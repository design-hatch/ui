/**
 * “组合”入口里的成品：用组件库的控件和容器拼的，不在组件库里，源码在 src/components/，项目可以照着拼。
 * 键是 components/ 里的文件名，示例在 combos/products/ 里同名的文件。分组名不和组件的分类重名
 */
export const PRODUCTS = {
  标志: {
    "brand-logo": "品牌标志 BrandLogo、TopBrand",
    "payment-logo": "支付方式标志 PaymentLogo",
  },
  组织和人: {
    "org-switcher": "组织切换 OrgSwitcher",
    "account-button": "账号按钮 AvatarButton、MenuAccount",
    "person-cell": "表格里的人 PersonCell",
    "person-info": "人员名片 PersonInfo",
    "password-strength": "密码强度 PasswordStrength",
  },
  上传和导入: {
    "file-upload": "文件上传 FileUpload、UploadFileList",
    "image-upload": "图片上传 ImageUpload",
    "avatar-upload": "头像上传 AvatarUpload",
    "import-result": "导入结果 ImportResult",
    "task-progress": "任务进度 TaskProgress",
  },
  卡片和看板: {
    "object-card": "对象卡片 ObjectCard",
    "kanban-card": "看板卡片 KanbanCard",
    "kanban-column-header": "看板列头 KanbanColumnHeader",
    "stat-card": "统计卡 StatCard",
  },
  记录和消息: {
    "activity-item": "操作记录 ActivityItem、ActivityList",
    "message-row": "消息 MessageRow",
  },
  视图和列: {
    "view-bar": "视图栏 ViewBar",
    "header-menu": "表头菜单 HeaderMenu",
  },
} as const satisfies Record<string, Record<string, string>>;
