import { useRef } from "react";
import { Bell, Bug, Palette, Settings2, User } from "lucide-react";
import ScrollPage from "@/scenes/launcher/components/ScrollPage";
import FormSection from "@/scenes/launcher/components/FormSection";
import SchemaForm, { field, type SchemaItem } from "@/scenes/launcher/components/SchemaForm";
import SectionNav, { type SectionNavItem } from "@/scenes/launcher/components/SectionNav";
import AccentPicker from "@/components/rockoon-ui/AccentPicker";
import { scrollToSection, useScrollSpy } from "@/scenes/launcher/lib/scroll-spy";
import { dialog, message } from "@/scenes/launcher/lib/feedback";
import { isMac } from "@/scenes/launcher/lib/platform";
import { setPref, usePref } from "@/stores/pref";

const SECTIONS: SectionNavItem[] = [
  { id: "appearance", label: "外观", icon: Palette },
  { id: "account", label: "账户", icon: User },
  { id: "notify", label: "通知", icon: Bell },
  { id: "debug", label: "调试", icon: Bug, badge: "dev" }
];

export default function SettingsPage() {
  // 订阅用到的偏好：SchemaForm 只读 field.get()，不订阅 store
  const theme = usePref(s => s.theme);
  const accent = usePref(s => s.accent);
  const background = usePref(s => s.background);
  const centerWindow = usePref(s => s.centerWindow);
  const blur = usePref(s => s.blur);
  const nickname = usePref(s => s.nickname);

  const scrollRef = useRef<HTMLDivElement>(null);
  const active = useScrollSpy(
    SECTIONS.map(s => s.id),
    scrollRef
  );

  const appearance: SchemaItem[] = [
    {
      type: "select",
      label: "明暗",
      field: field(theme, v => setPref({ theme: v })),
      options: [
        { value: "auto", label: "跟随系统" },
        { value: "light", label: "浅色" },
        { value: "dark", label: "深色" }
      ]
    },
    {
      type: "custom",
      label: "主题色",
      render: () => (
        <AccentPicker value={accent} onChange={v => setPref({ accent: v })} />
      )
    },
    {
      type: "select",
      label: "背景",
      tip: "背景动效在窗口不在前台时自动暂停。",
      field: field(background, v => setPref({ background: v })),
      options: [
        { value: "aurora", label: "极光" },
        { value: "isometric", label: "方块" },
        { value: "dots", label: "点阵" },
        { value: "none", label: "无" }
      ]
    },
    {
      type: "slider",
      label: "间距",
      field: field(blur, v => setPref({ blur: v })),
      max: 20,
      format: v => `${v}px`
    },
    {
      type: "switch",
      label: "启动时居中",
      hidden: isMac,
      field: field(centerWindow, v => setPref({ centerWindow: v }))
    }
  ];

  const account: SchemaItem[] = [
    {
      type: "input",
      label: "昵称",
      placeholder: "未设置",
      field: field(nickname, v => setPref({ nickname: v }))
    },
    {
      type: "button",
      label: "退出登录",
      onClick: () =>
        void dialog
          .confirm({ title: "退出登录？", confirmText: "退出", cancelText: "取消" })
          .then(ok => ok && message.success("已退出"))
    }
  ];

  const notify: SchemaItem[] = [
    { type: "button", label: "成功提示", onClick: () => message.success("保存成功") },
    {
      type: "button",
      label: "错误提示",
      onClick: () => message.error("保存失败", { description: "磁盘已满" })
    },
    {
      type: "button",
      label: "Promise 提示",
      onClick: () =>
        message.promise(new Promise(r => setTimeout(r, 1200)), {
          loading: "处理中…",
          success: "处理完成",
          error: "处理失败"
        })
    },
    {
      type: "button",
      label: "异步确认弹窗",
      tip: "onConfirm 返回 Promise 时确认按钮转圈；返回 false 则不关闭。",
      onClick: () =>
        dialog.info({
          title: "同步数据",
          content: "将花费几秒钟。",
          confirmText: "开始",
          cancelText: "取消",
          onConfirm: () => new Promise(r => setTimeout(r, 1500))
        })
    }
  ];

  const debug: SchemaItem[] = [
    {
      type: "button",
      label: "清空本地存储",
      onClick: () =>
        dialog.error({
          title: "清空本地存储？",
          content: "所有偏好会恢复默认，应用会重新加载。",
          confirmText: "清空",
          cancelText: "取消",
          destructive: true,
          onConfirm: () => {
            localStorage.clear();
            location.reload();
          }
        })
    }
  ];

  return (
    <ScrollPage
      icon={Settings2}
      title="设置"
      subtitle="ScrollPage / SchemaForm / SectionNav 示例"
      scrollRef={scrollRef}
      nav={<SectionNav items={SECTIONS} activeId={active} onSelect={scrollToSection} />}
    >
      <FormSection id="appearance" icon={Palette} title="外观">
        <SchemaForm items={appearance} />
      </FormSection>
      <FormSection id="account" icon={User} title="账户" description="本地账户，不会上传">
        <SchemaForm items={account} />
      </FormSection>
      <FormSection id="notify" icon={Bell} title="通知">
        <SchemaForm items={notify} />
      </FormSection>
      <FormSection id="debug" icon={Bug} title="调试" badge="dev">
        <SchemaForm items={debug} />
      </FormSection>
      {/* 留白：让最后一节也能滚到顶部，目录高亮能走到它 */}
      <div className="h-[40vh]" aria-hidden />
    </ScrollPage>
  );
}
