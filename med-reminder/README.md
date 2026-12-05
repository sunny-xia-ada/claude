# Med Reminder

A small single-page tool for people who take medicine on a schedule. It does three things only:

1. **Reminders**: set one or more daily times per medicine. When a dose is due, the page shows a banner, plays a tone, and sends a browser notification if you allow it.
2. **Dose log**: mark each dose as taken or skipped (with undo). The History tab shows the last 7 days and recent entries.
3. **Low stock → reorder**: the tool counts down stock as you take doses and warns when only a few days are left. The **Reorder at pharmacy** button opens a pharmacy page that *you* entered for that medicine (or a default link from Settings). Ordering and paying happen on the pharmacy's site, not here.

## Limits

- Reminders only work while the page is open. Closing the tab or locking the screen stops them.
- All data stays in your browser (`localStorage`). Nothing is uploaded, and it does not sync between devices.
- No prescription handling, no ordering, no payment.

## Use

Open `index.html` in a browser. It opens with sample data; clear it under **Settings → Clear all data**. The **中文** button switches the interface to Chinese.

<details>
<summary>中文说明</summary>

一个给需要定期服药的人用的小网页，只做三件事：

1. **提醒**：每种药可以设几个服药时间，到点时页面顶部提醒并响铃，允许的话也会发浏览器通知。
2. **记录**：每次标记“已服”或“跳过”，可以撤销；“记录”页显示近 7 天和最近的记录。
3. **快吃完时复购**：按服药自动扣库存，剩余天数不够时提醒，“去药房复购”按钮打开你自己填写的药房页面，下单和付款在药房完成。

限制：只有页面开着时才会提醒；数据只存在这个浏览器里，不上传、不跨设备同步；不处理处方，不下单，不付款。

</details>
