package main

import (
	"flag"
	"log"
	"net/http"
	"os"
	"strings"
	"time"
)

var (
	BuildTime = "unknown"
	GitCommit = "unknown"
)

func main() {
	log.SetOutput(os.Stdout)
	log.SetFlags(log.LstdFlags | log.Lmicroseconds | log.LUTC)

	listenAddr := flag.String("listen", ":8888", "HTTP listen address, for example :8888 or 127.0.0.1:8888")
	readHeaderTimeout := flag.Duration("read-header-timeout", 15*time.Second, "HTTP server read header timeout")
	flag.Parse()

	server := newProxyServer()
	httpServer := &http.Server{
		Addr:              *listenAddr,
		Handler:           server,
		ReadHeaderTimeout: *readHeaderTimeout,
	}

	log.Printf(
		"Go Proxy Ex starting\n  Build Time         : %s\n  Git Commit         : %s\n  Listen Address     : %s\n  Read Header Timeout: %s",
		buildMetadataValue(BuildTime),
		buildMetadataValue(GitCommit),
		httpServer.Addr,
		httpServer.ReadHeaderTimeout,
	)
	log.Fatal(httpServer.ListenAndServe())
}

func buildMetadataValue(v string) string {
	v = strings.TrimSpace(v)
	if v == "" {
		return "unknown"
	}
	return v
}
