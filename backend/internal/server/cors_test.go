package server

import (
	"net/http"
	"net/http/httptest"
	"testing"
)

func runCORS(t *testing.T, origin string) *httptest.ResponseRecorder {
	t.Helper()
	h := cors(http.HandlerFunc(func(w http.ResponseWriter, _ *http.Request) {
		w.WriteHeader(http.StatusOK)
	}))
	req := httptest.NewRequest(http.MethodGet, "/api/workspaces", nil)
	if origin != "" {
		req.Header.Set("Origin", origin)
	}
	rr := httptest.NewRecorder()
	h.ServeHTTP(rr, req)
	return rr
}

func TestCORSAllowsConfiguredOrigin(t *testing.T) {
	t.Setenv("QZDA_MODE", "pro")
	t.Setenv("QZDA_CORS_ORIGINS", "https://app.example.com, https://admin.example.com")
	rr := runCORS(t, "https://app.example.com")
	if got := rr.Header().Get("Access-Control-Allow-Origin"); got != "https://app.example.com" {
		t.Fatalf("Allow-Origin=%q", got)
	}
	if got := rr.Header().Get("Access-Control-Allow-Credentials"); got != "true" {
		t.Fatalf("Allow-Credentials=%q", got)
	}
}

func TestCORSRejectsUnknownOrigin(t *testing.T) {
	t.Setenv("QZDA_MODE", "pro")
	t.Setenv("QZDA_CORS_ORIGINS", "https://app.example.com")
	rr := runCORS(t, "https://evil.example.com")
	if got := rr.Header().Get("Access-Control-Allow-Origin"); got != "" {
		t.Fatalf("unknown origin must not be reflected, got %q", got)
	}
}

func TestCORSDevDefaultsAllowVite(t *testing.T) {
	t.Setenv("QZDA_MODE", "dev")
	t.Setenv("QZDA_CORS_ORIGINS", "")
	rr := runCORS(t, "http://localhost:8010")
	if got := rr.Header().Get("Access-Control-Allow-Origin"); got != "http://localhost:8010" {
		t.Fatalf("Allow-Origin=%q", got)
	}
}

func TestCORSWildcardOnlyWorksInDevAndDropsCredentials(t *testing.T) {
	t.Setenv("QZDA_MODE", "dev")
	t.Setenv("QZDA_CORS_ORIGINS", "*")
	rr := runCORS(t, "https://any.example.com")
	if got := rr.Header().Get("Access-Control-Allow-Origin"); got != "*" {
		t.Fatalf("dev wildcard Allow-Origin=%q", got)
	}
	if got := rr.Header().Get("Access-Control-Allow-Credentials"); got != "" {
		t.Fatalf("wildcard must not allow credentials, got %q", got)
	}

	t.Setenv("QZDA_MODE", "pro")
	rr = runCORS(t, "https://any.example.com")
	if got := rr.Header().Get("Access-Control-Allow-Origin"); got != "" {
		t.Fatalf("pro mode must ignore wildcard, got %q", got)
	}
}

func TestCORSPreflightWithoutAllowedOriginHasNoHeaders(t *testing.T) {
	t.Setenv("QZDA_MODE", "pro")
	t.Setenv("QZDA_CORS_ORIGINS", "https://app.example.com")
	h := cors(http.HandlerFunc(func(w http.ResponseWriter, _ *http.Request) {
		w.WriteHeader(http.StatusOK)
	}))
	req := httptest.NewRequest(http.MethodOptions, "/api/workspaces", nil)
	req.Header.Set("Origin", "https://evil.example.com")
	rr := httptest.NewRecorder()
	h.ServeHTTP(rr, req)
	if rr.Code != http.StatusNoContent {
		t.Fatalf("preflight status=%d", rr.Code)
	}
	if got := rr.Header().Get("Access-Control-Allow-Origin"); got != "" {
		t.Fatalf("preflight must not allow unknown origin, got %q", got)
	}
}