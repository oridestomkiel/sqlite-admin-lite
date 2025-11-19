.PHONY: install dev build preview lint format clean

install:
	pnpm install

dev:
	pnpm run dev

build:
	pnpm run build

preview:
	pnpm run preview

lint:
	pnpm run lint

format:
	pnpm run format

docker-build:
	docker build -t sqlite-admin-lite .

clean:
	rm -rf node_modules dist pnpm-lock.yaml
