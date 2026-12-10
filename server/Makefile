.PHONY: run test build build-vps-amd64 build-vps-arm64 clean

run:
	DB_DRIVER=sqlite go run ./cmd/main.go

test:
	go test -v ./tests/...

build:
	CGO_ENABLED=0 go build -ldflags="-s -w" -o bin/tasaf-api ./cmd/main.go

# Cross-compile binary statis hemat RAM untuk VPS Ubuntu/Debian x86_64
build-vps-amd64:
	CGO_ENABLED=0 GOOS=linux GOARCH=amd64 go build -ldflags="-s -w" -o bin/tasaf-api-linux-amd64 ./cmd/main.go

# Cross-compile untuk VPS ARM64
build-vps-arm64:
	CGO_ENABLED=0 GOOS=linux GOARCH=arm64 go build -ldflags="-s -w" -o bin/tasaf-api-linux-arm64 ./cmd/main.go

clean:
	rm -rf bin/ tasafkids.db
