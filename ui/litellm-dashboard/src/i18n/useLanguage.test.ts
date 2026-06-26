import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { renderHook, waitFor } from "@testing-library/react";
import { useLanguage } from "./useLanguage";
import { LOCAL_STORAGE_EVENT } from "@/utils/localStorageUtils";

describe("useLanguage", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it("defaults to zh-CN when nothing is stored", () => {
    const { result } = renderHook(() => useLanguage());

    expect(result.current).toBe("zh-CN");
  });

  it("returns en when stored and custom LOCAL_STORAGE_EVENT fires for the lang key", async () => {
    const { result } = renderHook(() => useLanguage());

    expect(result.current).toBe("zh-CN");

    localStorage.setItem("lang", "en");
    const customEvent = new CustomEvent(LOCAL_STORAGE_EVENT, {
      detail: { key: "lang" },
    });
    window.dispatchEvent(customEvent);

    await waitFor(() => {
      expect(result.current).toBe("en");
    });
  });

  it("ignores custom LOCAL_STORAGE_EVENT for unrelated keys", () => {
    const { result } = renderHook(() => useLanguage());

    expect(result.current).toBe("zh-CN");

    localStorage.setItem("lang", "en");
    const customEvent = new CustomEvent(LOCAL_STORAGE_EVENT, {
      detail: { key: "otherKey" },
    });
    window.dispatchEvent(customEvent);

    expect(result.current).toBe("zh-CN");
  });

  it("ignores storage events for unrelated keys", () => {
    const { result } = renderHook(() => useLanguage());

    const storageEvent = new StorageEvent("storage", {
      key: "otherKey",
      newValue: "en",
    });
    window.dispatchEvent(storageEvent);

    expect(result.current).toBe("zh-CN");
  });

  it("updates to en when storage event fires for the lang key", async () => {
    const { result } = renderHook(() => useLanguage());

    localStorage.setItem("lang", "en");
    const storageEvent = new StorageEvent("storage", {
      key: "lang",
      newValue: "en",
    });
    window.dispatchEvent(storageEvent);

    await waitFor(() => {
      expect(result.current).toBe("en");
    });
  });

  it("falls back to zh-CN for an unsupported stored value", () => {
    localStorage.setItem("lang", "fr");

    const { result } = renderHook(() => useLanguage());

    expect(result.current).toBe("zh-CN");
  });
});
