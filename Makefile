URMAILCTL ?= ../../urmail/bin/urmailctl
SIGNING_KEY ?= $(HOME)/.urmail/official-signing.key

.PHONY: validate pack clean

validate:
	@python3 -c 'import glob, json, os; m=json.load(open("manifest.json")); assert m["id"]=="frost" and m["kind"]=="theme" and m["theme_type"]=="theme"; assert "assets/theme.css" in m.get("stylesheets", []); [(_ for _ in ()).throw(AssertionError(s)) if not os.path.isfile(s) else None for s in m["stylesheets"]]; json.load(open("tokens.json")); zh=json.load(open("i18n/zh-CN.json")); en=json.load(open("i18n/en.json")); assert set(zh.keys())==set(en.keys()) and all(k.startswith("theme.frost.") for k in zh); [json.load(open(p)) for p in glob.glob("i18n/*.json")]'
	@test -s assets/theme.css
	@test -f preview.png
	@echo "frost theme manifest, stylesheets, i18n, and assets validated"

pack: validate
	@mkdir -p dist
	@rm -f dist/frost.urtheme
	$(URMAILCTL) theme pack --dir . --out dist/frost.urtheme --key $(SIGNING_KEY)

clean:
	rm -rf dist
