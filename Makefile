SHELL := /usr/bin/bash

.PHONY: up seed dev test lint contracts-check gen-event

up:
	cd infra && docker compose up -d

seed:
	cd infra && ./seed-local.sh

dev:
	pnpm dev

test:
	pnpm test

lint:
	pnpm lint

contracts-check:
	pnpm contracts:check

gen-event:
	./node_modules/.bin/hygen event new name=$(name)

