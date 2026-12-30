import { Platform } from "obsidian";

type ElectronDialog = {
  showOpenDialogSync(options: {
    title: string;
    defaultPath?: string;
    properties: string[];
  }): string[] | undefined;
};

type ElectronWindow = Window & {
  electron?: {
    remote?: {
      dialog?: ElectronDialog;
    };
  };
};

function getElectronShell(): { openPath(path: string): Promise<string> } {
  const electron = require("electron") as { shell?: { openPath(path: string): Promise<string> } };
  if (!electron?.shell) throw new Error("当前 Obsidian 版本无法调用系统文件夹打开接口");
  return electron.shell;
}

export function chooseComputerFolder(defaultPath?: string): string | null {
  if (!Platform.isDesktopApp) throw new Error("选择电脑文件夹仅支持 Obsidian 桌面版");
  const dialog = (window as ElectronWindow).electron?.remote?.dialog;
  if (!dialog) throw new Error("当前 Obsidian 版本无法打开文件夹选择器");
  const selected = dialog.showOpenDialogSync({
    title: "选择小红书图片导出文件夹",
    defaultPath: defaultPath || undefined,
    properties: ["openDirectory", "createDirectory", "dontAddToRecent"]
  });
  return selected?.[0] ?? null;
}

export async function openComputerFolder(folderPath: string): Promise<void> {
  if (!Platform.isDesktopApp) throw new Error("打开电脑文件夹仅支持 Obsidian 桌面版");
  const result = await getElectronShell().openPath(folderPath);
  if (result) throw new Error(result);
}
