URMAILCTL ?= ../../urmail/bin/urmailctl
SIGNING_KEY ?= $(HOME)/.urmail/official-signing.key

.PHONY: validate pack clean

validate:
	@python3 -c 'import json; m=json.load(open("manifest.json")); assert m["id"]=="frost" and m["kind"]=="theme" and m["theme_type"]=="skin"; json.load(open("tokens.json"))'
	@test -f preview.png
	@echo "frost theme manifest and assets validated"

pack: validate
	@mkdir -p dist
	@rm -f dist/frost.urtheme
	$(URMAILCTL) theme pack --dir . --out dist/frost.urtheme --key $(SIGNING_KEY)

clean:
	rm -rf dist
