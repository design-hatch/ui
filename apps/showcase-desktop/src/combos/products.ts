/**
 * “组合”入口里的成品：用组件库的控件和容器拼的，不在组件库里，源码在 src/components/，项目可以照着拼。
 * 键是 components/ 里的文件名，示例在 combos/products/ 里同名的文件。分组名不和组件的分类重名
 */
export const PRODUCTS = {
  标志: {
    "brand-logo": "品牌标志 BrandLogo",
    "payment-logo": "支付方式标志 PaymentLogo",
  },
  文件和传输: {
    "file-item": "文件项 FileItem",
    "transfer-panel": "传输面板 TransferPanel",
  },
  会话: {
    "message-bubble": "消息气泡 MessageBubble",
    "message-input": "消息输入栏 MessageInput",
    "chat-notice": "会话提示 ChatNotice",
  },
  侧边栏和工具栏: {
    "app-sidebar": "应用侧边栏 AppSidebar",
    "selection-toolbar": "批量操作 SelectionToolbar",
  },
  对话框里的内容: {
    "pick-list": "勾选清单 PickList",
    "conflict-dialog": "同步冲突 ConflictDialog",
  },
  表格和检查器: {
    "person-cell": "人这一格 PersonCell",
    "inspector-empty": "没有选中 InspectorEmpty",
  },
} as const satisfies Record<string, Record<string, string>>;
