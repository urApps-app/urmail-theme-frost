URMAILCTL ?= ../../urmail/bin/urmailctl
SIGNING_KEY ?= $(HOME)/.urmail/official-signing.key
NODE ?= node

.PHONY: build validate pack clean

build:
	@$(NODE) scripts/validate.mjs

validate:
	@$(NODE) scripts/validate.mjs
	@test -s assets/theme.css
	@test -f preview.png

pack: validate
	@mkdir -p dist
	@rm -f dist/frost.urtheme
	$(URMAILCTL) theme pack --dir . --out dist/frost.urtheme --key $(SIGNING_KEY)

clean:
	rm -rf dist
