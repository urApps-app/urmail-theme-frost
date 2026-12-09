URMAILCTL ?= ../../urmail/bin/urmailctl
SIGNING_KEY ?= $(HOME)/.urmail/official-signing.key
ESBUILD ?= $(shell if [ -x ../../urmail/web/node_modules/.bin/esbuild ]; then echo ../../urmail/web/node_modules/.bin/esbuild; elif command -v esbuild >/dev/null 2>&1; then command -v esbuild; else echo "npx --yes esbuild"; fi)

.PHONY: build validate pack clean

build:
	@mkdir -p dist
	$(ESBUILD) src/theme.tsx \
		--bundle \
		--format=esm \
		--platform=browser \
		--target=es2022 \
		--jsx=automatic \
		--outfile=dist/theme.mjs \
		--external:react \
		--external:react-dom \
		--external:react/jsx-runtime \
		--external:@urmail/sdk \
		--external:@urmail/hooks \
		--external:@urmail/ui \
		--external:@urmail/i18n

validate: build
	@python3 -c 'import glob, json, os; m=json.load(open("manifest.json")); assert m["schema_version"]==2 and m["id"]=="frost" and m["kind"]=="theme"; assert "theme_type" not in m and "supported_ui_slots" not in m and "supported_capabilities" not in m; assert "extension_layout" not in m.get("default_options", {}); assert m.get("frontend", {}).get("entry")=="dist/theme.mjs"; assert m.get("i18n", {}).get("textdomain")=="theme:frost"; assert "assets/theme.css" in m.get("stylesheets", []); [(_ for _ in ()).throw(AssertionError(s)) if not os.path.isfile(s) else None for s in m["stylesheets"]]; assert os.path.isfile("dist/theme.mjs"); json.load(open("tokens.json")); zh=json.load(open("i18n/zh-CN.json")); en=json.load(open("i18n/en.json")); assert set(zh.keys())==set(en.keys()) and all(k.startswith("theme.frost.") for k in zh); [json.load(open(p)) for p in glob.glob("i18n/*.json")]; assert all("--vellum-" not in open(p).read() for p in ["manifest.json", "tokens.json", "assets/theme.css"])'
	@test -s assets/theme.css
	@test -s dist/theme.mjs
	@test -f preview.png
	@echo "frost theme manifest v2, tokens, stylesheets, ESM bundle, i18n, and assets validated"

pack: validate
	@mkdir -p dist
	@rm -f dist/frost.urtheme
	$(URMAILCTL) theme pack --dir . --out dist/frost.urtheme --key $(SIGNING_KEY)

clean:
	rm -rf dist
