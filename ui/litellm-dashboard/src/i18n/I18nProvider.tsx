"use client";

import React, { useEffect } from "react";
import { ConfigProvider } from "antd";
import zhCN from "antd/locale/zh_CN";
import enUS from "antd/locale/en_US";
import { I18nextProvider } from "react-i18next";

import i18n from "./config";
import { useLanguage } from "./useLanguage";

export default function I18nProvider({ children }: { children: React.ReactNode }) {
  const language = useLanguage();

  useEffect(() => {
    if (i18n.language !== language) {
      void i18n.changeLanguage(language);
    }
  }, [language]);

  return (
    <I18nextProvider i18n={i18n}>
      <ConfigProvider locale={language === "zh-CN" ? zhCN : enUS}>{children}</ConfigProvider>
    </I18nextProvider>
  );
}
