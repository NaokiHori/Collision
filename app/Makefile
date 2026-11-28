IMAGE := naokihori/collision-app:latest
CONTAINER := collision-app
ARTIFACT ?= collision.wasm

help:
	@echo "build  : build wasm package"
	@echo "run    : execute collision simulator"
	@echo "fmt    : run fmt"
	@echo "clippy : run clippy"

build:
	docker rm -f $(CONTAINER) 2>/dev/null || true
	docker run \
    --name $(CONTAINER) \
    -v "${PWD}/Cargo.toml":/app/Cargo.toml:ro \
    -v "${PWD}/Cargo.lock":/app/Cargo.lock:ro \
    -v "${PWD}/src":/app/src:ro \
    $(IMAGE) \
    cargo build --lib --target wasm32-unknown-unknown --release
	docker cp $(CONTAINER):/app/target/wasm32-unknown-unknown/release/collision.wasm $(ARTIFACT)
	docker rm $(CONTAINER)

build-image:
	docker build --progress=plain -t $(IMAGE) .

run:
	mkdir -p output
	docker run \
    --init \
    --rm \
    -v "${PWD}/Cargo.toml":/app/Cargo.toml:ro \
    -v "${PWD}/Cargo.lock":/app/Cargo.lock:ro \
    -v "${PWD}/src":/app/src:ro \
    -v "${PWD}/output":/app/output \
    $(IMAGE) \
    cargo run --bin collision --locked --release

fmt:
	docker run \
    --rm \
    -v "${PWD}/Cargo.toml":/app/Cargo.toml:ro \
    -v "${PWD}/Cargo.lock":/app/Cargo.lock:ro \
    -v "${PWD}/src":/app/src \
    $(IMAGE) \
    cargo fmt

clippy:
	docker run \
    --rm \
    -v "${PWD}/Cargo.toml":/app/Cargo.toml:ro \
    -v "${PWD}/Cargo.lock":/app/Cargo.lock:ro \
    -v "${PWD}/src:/app/src:ro" \
    $(IMAGE) \
    cargo clippy

