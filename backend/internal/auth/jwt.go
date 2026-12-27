package auth

import (
	"crypto/hmac"
	"crypto/sha256"
	"encoding/base64"
	"encoding/json"
	"errors"
	"fmt"
	"os"
	"strings"
	"time"

	"github.com/qizhida-partner-platform/backend/internal/runtimeenv"
)

// DevFallbackSecret is the dev-only signing key. Pro mode must provision
// QZDA_JWT_SECRET explicitly; using this value in pro mode is rejected at boot.
const DevFallbackSecret = "de-dev-jwt-secret-change-me"

// Identity is the authenticated subject (Dev JWT stub; OIDC reserved for Phase E).
type Identity struct {
	ID                string   `json:"id"`
	Name              string   `json:"name"`
	Email             string   `json:"email"`
	Role              string   `json:"role"` // user | admin | auditor
	TenantID          string   `json:"tenantId"`
	WorkspaceID       string   `json:"workspaceId"`
	WorkspaceIDs      []string `json:"workspaceIds"`
	EnvironmentScopes []string `json:"environmentScopes"`
	Permissions       []string `json:"permissions"`
	MFAEnabled        bool     `json:"mfaEnabled"`
}

type claims struct {
	Identity
	Exp int64 `json:"exp"`
	Iat int64 `json:"iat"`
}

func secret() ([]byte, error) {
	if s := strings.TrimSpace(os.Getenv("QZDA_JWT_SECRET")); s != "" {
		return []byte(s), nil
	}
	// Library-level fallback for tests / embedded use. Production safety is
	// enforced once at boot by ValidateProductionConfig (called from apprun),
	// which refuses to start with this fallback in pro mode.
	return []byte(DevFallbackSecret), nil
}

// ValidateProductionConfig fails fast when pro mode is selected but the JWT
// secret is missing, still the dev fallback, or too short. apprun calls this
// before opening the listener so a misconfigured production cannot serve.
func ValidateProductionConfig() error {
	if !runtimeenv.FromEnv().IsPro() {
		return nil
	}
	s := strings.TrimSpace(os.Getenv("QZDA_JWT_SECRET"))
	if s == "" || s == DevFallbackSecret {
		return errors.New("QZDA_MODE=pro requires a non-default QZDA_JWT_SECRET")
	}
	if len(s) < 32 {
		return fmt.Errorf("QZDA_JWT_SECRET must be at least 32 bytes in pro mode (got %d)", len(s))
	}
	return nil
}

func b64(data []byte) string {
	return base64.RawURLEncoding.EncodeToString(data)
}

func Sign(id Identity, ttl time.Duration) (string, error) {
	now := time.Now()
	c := claims{Identity: id, Iat: now.Unix(), Exp: now.Add(ttl).Unix()}
	payload, err := json.Marshal(c)
	if err != nil {
		return "", err
	}
	header := b64([]byte(`{"alg":"HS256","typ":"JWT"}`))
	body := b64(payload)
	key, err := secret()
	if err != nil {
		return "", err
	}
	mac := hmac.New(sha256.New, key)
	mac.Write([]byte(header + "." + body))
	sig := b64(mac.Sum(nil))
	return header + "." + body + "." + sig, nil
}

func Parse(token string) (*Identity, error) {
	// Dev compatibility: accept mock-* tokens used by frontend tests / smoke.
	// Guarded by AllowMockIdentity so pro mode never accepts them, even when
	// Parse is called outside the HTTP middleware.
	if AllowMockIdentity() {
		if mapped := mapDevToken(token); mapped != nil {
			return mapped, nil
		}
	}
	parts := strings.Split(token, ".")
	if len(parts) != 3 {
		return nil, errors.New("invalid token")
	}
	key, err := secret()
	if err != nil {
		return nil, err
	}
	mac := hmac.New(sha256.New, key)
	mac.Write([]byte(parts[0] + "." + parts[1]))
	expected := b64(mac.Sum(nil))
	if !hmac.Equal([]byte(expected), []byte(parts[2])) {
		return nil, errors.New("bad signature")
	}
	raw, err := base64.RawURLEncoding.DecodeString(parts[1])
	if err != nil {
		return nil, err
	}
	var c claims
	if err := json.Unmarshal(raw, &c); err != nil {
		return nil, err
	}
	if c.Exp > 0 && time.Now().Unix() > c.Exp {
		return nil, errors.New("token expired")
	}
	id := c.Identity
	return &id, nil
}

func mapDevToken(token string) *Identity {
	switch token {
	case "mock-admin-token", "mock-model-admin-token":
		return &Identity{
			ID: "u1", Name: "平台管理员", Email: "admin@acme.com", Role: "admin",
			TenantID: "tenant-acme", WorkspaceID: "w1",
			WorkspaceIDs: []string{"w1", "w2", "w3", "w4"},
			EnvironmentScopes: []string{"sandbox", "staging", "production"},
			Permissions: RolePermissions("admin"), MFAEnabled: true,
		}
	case "mock-user-token", "mock-jwt-token":
		return &Identity{
			ID: "u2", Name: "业务构建者", Email: "user@acme.com", Role: "user",
			TenantID: "tenant-acme", WorkspaceID: "w1",
			WorkspaceIDs: []string{"w1", "w2"},
			EnvironmentScopes: []string{"sandbox", "staging"},
			Permissions: RolePermissions("user"), MFAEnabled: true,
		}
	case "mock-auditor-token":
		return &Identity{
			ID: "u3", Name: "合规审计员", Email: "audit@acme.com", Role: "auditor",
			TenantID: "tenant-acme", WorkspaceID: "w1",
			WorkspaceIDs: []string{"w1", "w2", "w3"},
			EnvironmentScopes: []string{"sandbox", "staging", "production"},
			Permissions: RolePermissions("auditor"), MFAEnabled: true,
		}
	default:
		return nil
	}
}
