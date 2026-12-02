package main

import (
	"context"
	"os"
	"os/exec"
	"strings"
	"testing"
	"time"
)

// TestReadmeQuickStart keeps the displayed program tied to the runnable source.
func TestReadmeQuickStart(t *testing.T) {
	readme, err := os.ReadFile("../README.md")
	if err != nil {
		t.Fatal(err)
	}
	_, section, ok := strings.Cut(string(readme), "## Basic Usage\n")
	_, snippet, opened := strings.Cut(section, "```go\n")
	snippet, _, closed := strings.Cut(snippet, "\n```")
	if !ok || !opened || !closed {
		t.Fatal("missing README program")
	}

	program, err := os.ReadFile("basic/main.go")
	if err != nil {
		t.Fatal(err)
	}
	_, body, found := strings.Cut(string(program), "package main\n")
	if !found || strings.TrimSpace(snippet) != strings.TrimSpace("package main\n"+body) {
		t.Fatal("README program differs from the runnable example")
	}

	_, expected, found := strings.Cut(snippet, "// Output:\n")
	if !found {
		t.Fatal("missing documented output")
	}
	var lines []string
	for _, line := range strings.Split(expected, "\n") {
		line = strings.TrimSpace(line)
		if strings.HasPrefix(line, "// ") {
			lines = append(lines, strings.TrimPrefix(line, "// "))
		}
	}

	ctx, cancel := context.WithTimeout(context.Background(), 2*time.Minute)
	defer cancel()
	cmd := exec.CommandContext(ctx, "go", "run", "basic/main.go")
	cmd.Env = append(os.Environ(), "NO_COLOR=1")
	output, err := cmd.CombinedOutput()
	if err != nil {
		t.Fatalf("run basic example: %v\n%s", err, output)
	}
	// The first line shows the caller path and changes with the checkout.
	_, dump, _ := strings.Cut(string(output), "\n")
	if got, want := strings.TrimSpace(dump), strings.Join(lines, "\n"); got != want {
		t.Fatalf("dump = %q, want %q", got, want)
	}
}
