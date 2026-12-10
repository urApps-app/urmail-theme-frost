import type { ComponentType, ReactNode } from "react";
import { useExtensionTranslation } from "@urmail/i18n";
import type { UrMailThemeContext } from "@urmail/sdk";
import { Region } from "@urmail/ui";

export const id = "frost";

function FrostDefaultHero() {
  const { t } = useExtensionTranslation("theme:frost");

  return (
    <section
      className="frost-workspace-hero"
      data-frost-hero="true"
      aria-label={t("theme.frost.hero.badge", "Frost Workspace")}
    >
      <span className="frost-workspace-hero__badge">
        {t("theme.frost.hero.badge", "Frost Workspace")}
      </span>
      <h2 className="frost-workspace-hero__title">
        {t("theme.frost.hero.title", "Cool clarity for focused teamwork")}
      </h2>
      <p className="frost-workspace-hero__subtitle">
        {t(
          "theme.frost.hero.subtitle",
          "Glacier surfaces, sharp hierarchy, and adaptive light/dark contrast.",
        )}
      </p>
    </section>
  );
}

type HomeTemplateProps = Record<string, unknown> & { children?: ReactNode };

const homeWrapperCache = new WeakMap<
  ComponentType<Record<string, unknown>>,
  ComponentType<HomeTemplateProps>
>();
let defaultHomeWrapper: ComponentType<HomeTemplateProps> | null = null;

function createFrostWorkspaceHome(
  CoreHome?: ComponentType<Record<string, unknown>>,
): ComponentType<HomeTemplateProps> {
  if (CoreHome) {
    const cached = homeWrapperCache.get(CoreHome);
    if (cached) return cached;
  } else if (defaultHomeWrapper) {
    return defaultHomeWrapper;
  }

  function FrostWorkspaceHome(props: HomeTemplateProps) {
    return (
      <div className="frost-workspace-home" data-theme="frost">
        <Region
          name="theme.frost.workspace.hero"
          layout="vertical"
          context={{ themeId: id }}
          fallback={<FrostDefaultHero />}
        />
        {CoreHome ? (
          <CoreHome {...props} />
        ) : (
          <>
            {props.children}
            <Region name="workspace.home.widgets" layout="vertical" />
          </>
        )}
      </div>
    );
  }

  FrostWorkspaceHome.displayName = "FrostWorkspaceHome";
  if (CoreHome) {
    homeWrapperCache.set(CoreHome, FrostWorkspaceHome);
  } else {
    defaultHomeWrapper = FrostWorkspaceHome;
  }
  return FrostWorkspaceHome;
}

export const templates: Record<string, ComponentType<HomeTemplateProps>> = {};

export function setup(ctx: UrMailThemeContext): () => void {
  const unregisterFilter = ctx.hooks.addFilter<
    ComponentType<Record<string, unknown>>
  >("theme.template:workspace.home", (CoreHome) =>
    createFrostWorkspaceHome(CoreHome),
  );

  return () => {
    unregisterFilter();
  };
}

export function activate(ctx: UrMailThemeContext): () => void {
  return setup(ctx);
}

export default {
  id,
  templates,
  setup,
};
