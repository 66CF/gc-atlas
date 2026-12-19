# GC Atlas

浦江选课评价前端预览。基于 [UW Flow](https://github.com/UWFlow/uwflow) 的 React 工程，保留其 MIT 许可证。极光组件来自 [Aceternity UI](https://ui.aceternity.com/components/aurora-background)。

## Vercel

导入仓库，根目录保持为仓库根目录，使用 Other 和仓库内的 `vercel.json`。默认无需环境变量。构建使用 Bun 1.4.4 和 `build:atlas`，输出到 `build-atlas`。

预览默认使用浏览器内的示例数据，教师、学期、评分和评论均为演示内容。可搜索课程、筛选、查看课程与教师详情，切换浏览器语言或系统外观。登录、投稿、投票和上传关闭。星标只保存到当前浏览器。

- `/explore` 课程列表
- `/course/162` 英语写作
- `/course/220` 计算机视觉

## 本地运行

```sh
bun install --frozen-lockfile
bun run atlas
```

## 接入后端

仅在已准备好 CourseReview 服务后设置 `REACT_APP_DEMO=false` 并重新构建。线上还需配置 `REACT_APP_API_BASE_URL`、跨域会话与 CSRF，或自行在 SPA 回退规则之前添加同源 API 代理。详见 [ATLAS.md](ATLAS.md)。本仓库不包含数据库、用户数据或后端服务。
