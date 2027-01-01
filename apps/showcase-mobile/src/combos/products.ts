/**
 * “组合”入口里的成品：用组件库的控件和容器拼的，不在组件库里，源码在 src/components/，项目可以照着拼。
 * 键是 components/ 里的文件名，示例在 combos/products/ 里同名的文件。分组名不和组件的分类重名
 */
export const PRODUCTS = {
  标志和登录: {
    "social-login-button": "第三方登录按钮 SocialLoginButton",
    "social-logo": "第三方标志 SocialLogo",
    "payment-logo": "支付方式标志 PaymentLogo",
  },
  上传和选日期: {
    "image-upload": "图片上传 ImageUpload",
    "file-upload": "文件上传 FileUpload",
    "avatar-upload": "头像上传 AvatarUpload",
    "quick-date": "快选日期 QuickDate",
  },
  入口和条目: {
    "entry-grid": "宫格入口 EntryGrid",
    "photo-item": "图文列表项 PhotoItem",
    "photo-card": "图文卡片 PhotoCard",
  },
  权限: {
    "permission-sheet": "权限说明 PermissionSheet",
    "permission-notice": "权限提示条 PermissionNotice",
    "permission-item": "权限项 PermissionItem",
  },
  对话和评论: {
    "message-bubble": "消息气泡 MessageBubble",
    "message-input": "消息输入栏 MessageInput",
    "chat-notice": "会话提示 ChatNotice",
    "comment-item": "评论项 CommentItem",
  },
  扫码: {
    "scan-frame": "扫码框 ScanFrame",
    "scan-tool": "扫码工具 ScanTool",
  },
  地图: {
    "map-view": "地图 MapView",
    "map-marker": "地图标记 MapMarker",
    "locate-button": "定位按钮 LocateButton",
    "place-card": "地点卡片 PlaceCard",
  },
} as const satisfies Record<string, Record<string, string>>;
