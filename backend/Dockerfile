FROM golang:1.21

RUN apt-get update && apt-get install -y gcc

WORKDIR /app

COPY . .

RUN GOPROXY=https://goproxy.cn,direct go mod download
RUN CGO_ENABLED=1 CC=gcc go build -o main .

EXPOSE 8080

CMD ["./main"]