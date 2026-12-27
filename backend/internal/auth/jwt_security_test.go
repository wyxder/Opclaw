package auth

import (
	"strings"
	"testing"
)

func TestValidateProductionConfigRequiresSecret(t *testing.T) {
	t.Setenv("QZDA_MODE", "pro")
	t.Setenv("QZDA_JWT_SECRET", "")
	if err := ValidateProductionConfig(); err == nil {
		t.Fatal("expected error when QZDA_JWT_SECRET is empty in pro mode")
	}

	t.Setenv("QZDA_JWT_SECRET", DevFallbackSecret)
	if err := ValidateProductionConfig(); err == nil {
		t.Fatal("expected error when QZDA_JWT_SECRET is still the dev fallback")
	}

	t.Setenv("QZDA_JWT_SECRET", "short")
	if err := ValidateProductionConfig(); err == nil {
		t.Fatal("expected error when QZDA_JWT_SECRET is shorter than 32 bytes")
	}

	t.Setenv("QZDA_JWT_SECRET", strings.Repeat("s", 32))
	if err := ValidateProductionConfig(); err != nil {
		t.Fatalf("unexpected error for valid secret: %v", err)
	}
}

func TestValidateProductionConfigAllowsDevFallbackInDev(t *testing.T) {
	t.Setenv("QZDA_MODE", "dev")
	t.Setenv("QZDA_JWT_SECRET", "")
	if err := ValidateProductionConfig(); err != nil {
		t.Fatalf("dev mode should allow the fallback secret: %v", err)
	}
}

func TestParseRejectsMockTokenInProMode(t *testing.T) {
	t.Setenv("QZDA_MODE", "pro")
	t.Setenv("QZDA_JWT_SECRET", strings.Repeat("s", 32))
	if _, err := Parse("mock-admin-token"); err == nil {
		t.Fatal("pro mode must not accept mock-* tokens")
	}
}

func TestParseAcceptsMockTokenInDevMode(t *testing.T) {
	t.Setenv("QZDA_MODE", "dev")
	id, err := Parse("mock-admin-token")
	if err != nil {
		t.Fatalf("dev mode should accept mock tokens: %v", err)
	}
	if id == nil || id.Role != "admin" {
		t.Fatalf("unexpected identity: %+v", id)
	}
}