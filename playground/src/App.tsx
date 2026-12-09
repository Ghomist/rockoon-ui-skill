import { useEffect } from "react";
import { Navigate, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { Boxes, Home, Library, LifeBuoy, Settings } from "lucide-react";
import { TooltipProvider } from "@/components/ui/tooltip";
import AppToaster from "@/components/app/AppToaster";
import GlobalDialogHost from "@/components/app/GlobalDialogHost";
import TitleBar, { AppBrand } from "@/components/app/TitleBar";
import AppSidebar, { SidebarTip, type SidebarEntry } from "@/components/app/AppSidebar";
import StatusDot from "@/components/app/StatusDot";
import AppBackground from "@/components/backgrounds/AppBackground";
import { AnimatedRoutes, createPageRegistry } from "@/lib/rockoon-ui/pages";
import { useAccent, useDarkMode } from "@/lib/rockoon-ui/theme";
import { watchWindowActivity } from "@/lib/rockoon-ui/activity";
import { message } from "@/lib/rockoon-ui/feedback";
import { setPref, usePref } from "@/stores/pref";

const { page, preloadPages } = createPageRegistry();
const HomePage = page(() => import("@/pages/HomePage"));
const LibraryPage = page(() => import("@/pages/LibraryPage"));
const SettingsPage = page(() => import("@/pages/SettingsPage"));

const entries: SidebarEntry[] = [
  { kind: "link", label: "首页", to: "/home", icon: Home },
  { kind: "section", label: "内容" },
  { kind: "link", label: "资源库", to: "/library", icon: Library, badge: 3 },
  {
    kind: "action",
    label: "打开新窗口",
    icon: Boxes,
    external: true,
    onClick: () => message.info("这里可以打开第二个 Tauri 窗口")
  },
  { kind: "section", label: "应用" },
  { kind: "link", label: "设置", to: "/settings", icon: Settings }
];

export default function App() {
  const theme = usePref(s => s.theme);
  useDarkMode(theme);
  useAccent(usePref(s => s.accent));
  useEffect(() => watchWindowActivity(), []);

  return (
    <>
      <AppToaster theme={theme === "auto" ? "system" : theme} />
      <GlobalDialogHost />
      <TooltipProvider delayDuration={300}>
        <MainLayout />
      </TooltipProvider>
    </>
  );
}

function MainLayout() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const collapsed = usePref(s => s.sidebarCollapsed);
  const background = usePref(s => s.background);

  // 恢复上次的页面；之后每次切页记下来
  useEffect(() => {
    const last = usePref.getState().route;
    if (last && last !== pathname) navigate(last, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => setPref({ route: pathname }), [pathname]);

  return (
    <div className="flex h-screen flex-col bg-background text-foreground">
      <TitleBar
        brand={<AppBrand logo={<Boxes />} name="Playground" version="0.1.0" />}
      />
      <div className="relative flex flex-1 overflow-hidden">
        {/* 背景层在 main 外面：切页不重挂载，内容高度也撑不动它 */}
        <AppBackground type={background} />
        <AppSidebar
          entries={entries}
          collapsed={collapsed}
          onCollapsedChange={v => setPref({ sidebarCollapsed: v })}
          labels={{ expand: "展开侧栏", collapse: "收起侧栏" }}
          footer={c => (
            <SidebarTip collapsed={c} label="空闲">
              <div className="flex h-8 items-center gap-2.5 px-3 text-xs text-muted-foreground">
                <StatusDot active={false} />
                {!c && <span className="truncate">空闲</span>}
                {!c && <LifeBuoy className="ml-auto size-3.5" />}
              </div>
            </SidebarTip>
          )}
        />
        <main className="relative flex-1 overflow-auto">
          <AnimatedRoutes preload={preloadPages}>
            <Routes>
              <Route path="/home" element={<HomePage />} />
              <Route path="/library" element={<LibraryPage />} />
              <Route path="/settings" element={<SettingsPage />} />
              <Route path="*" element={<Navigate to="/home" replace />} />
            </Routes>
          </AnimatedRoutes>
        </main>
      </div>
    </div>
  );
}
