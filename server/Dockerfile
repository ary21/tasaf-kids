FROM golang:1.22-alpine AS builder
WORKDIR /app
COPY go.mod go.sum ./
RUN go mod download
COPY . .
RUN CGO_ENABLED=0 GOOS=linux go build -ldflags="-s -w" -o /tasaf-api ./cmd/main.go

FROM alpine:3.20
RUN apk --no-cache add ca-certificates tzdata
WORKDIR /opt/tasaf-api
COPY --from=builder /tasaf-api /opt/tasaf-api/tasaf-api
EXPOSE 8080
ENTRYPOINT ["/opt/tasaf-api/tasaf-api"]
