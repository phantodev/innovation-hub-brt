import { useTranslation } from "react-i18next";

import { BRAND_ASSETS } from "@/theme/constants";

import { LoginBrandLogo } from "./LoginBrandLogo";

export function BrandPanel() {
  const { t } = useTranslation("auth");

  return (
    <div
      className="relative hidden w-1/2 overflow-hidden lg:flex lg:flex-col lg:justify-between"
      aria-label={t("brandPanelAria")}
    >
      <img
        src={BRAND_ASSETS.loginBrandPanel}
        alt=""
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div
        className="absolute inset-0 bg-linear-to-br from-[#062443]/92 via-[#091019]/78 to-[#062443]/88"
        aria-hidden
      />

      <div className="relative z-10 flex flex-1 flex-col justify-between p-10 xl:p-14">
        <LoginBrandLogo inverted />

        <div className="max-w-md space-y-4 text-white">
          <p className="text-sm font-semibold uppercase tracking-[0.15em] text-[#c9a45f]">
            {t("brandPanelEyebrow")}
          </p>
          <h1 className="text-3xl font-semibold leading-tight tracking-tight xl:text-4xl">
            {t("brandPanelTitle")}
          </h1>
          <p className="text-base leading-relaxed text-white/75">{t("brandPanelDescription")}</p>
        </div>

        <p className="relative z-10 text-xs text-white/55">{t("brandPanelFootnote")}</p>
      </div>
    </div>
  );
}
