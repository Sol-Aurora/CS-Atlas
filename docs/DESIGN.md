# CS Atlas design and validation

## Interaction contract

Keep both searches on one board and one clock. Lead with the experiment question, then playback, editing, the paired grids and the conclusion. Results appear only at the final step. Keep numbers in the same order on both panels. The map reuses 432 SVG cells. An edit invalidates both traces, while a language change only relabels the current state.

Use the variables in style.css for text, muted copy, surfaces, dividers, algorithm colors, panel radius and spacing. Use system fonts and monospace numbers. Space controls by 8 px and group related items around the 16 px spacing token. Below or at 720 px stack the grids, keep brushes above them and allow scrolling until a brush is selected. Preserve native button and slider focus. Use a 3 px outline for keyboard navigation. Dashed borders, dot markers, endpoint letters and a continuous path supplement color.

Only button feedback uses a 120 ms transition. The pressed state moves down 1 px. Reduced motion removes transitions and movement. No autoplay or decorative loops. Hidden documents pause. Keep labels in i18n.js and use textContent for dynamic messages. A shared map contains no free text or browser storage.

## Local acceptance notes

Baseline deac6c0 matched the four deployed runtime files byte for byte. Baseline controls were Chinese only, painting was active by default and the SVG trees were rebuilt each step. Compare at Seed 45, step 149, browser widths 375, 768 and 1440 CSS pixels. English and Simplified Chinese layouts were checked at all three widths without horizontal document overflow. Small cells remain harder to target on phones.

- Browser checks covered playback, keyboard painting and Escape, mouse editing, reset, language persistence, switching at the end, invalid link fallback and reloading a displayed weighted map link. Headless clipboard readback was isolated. In a separate Chrome window, PowerShell verified an exact Windows clipboard match for the weighted map URL.
- A synthetic touch check initially missed after inserting measurement text moved the grid. Recomputing coordinates before each tap confirmed that View left the cell unchanged and a weight edit updated both grids. Native pointer capture was stubbed for this check. A subsequent Chrome touch emulation run with native pointer capture exposed skipped cells. Keeping the starting geometry and interpolating between events fixed the issue. All four targeted cells changed on retest. Physical touch remains unverified.
- A local measurement fixture activated the reduced-motion CSS rules directly and measured a 0 s transition. Chrome media emulation also confirmed the reduce query matched and the computed transition was 0 s. OS preference switching was not tested. A single 149-step run alternating scroll positions measured median 1.8 ms and p95 5.1 ms for drawing plus forced layout. The longest frame interval was 58.3 ms. Reported JS heap was 12.34 MB before and 12.29 MB after. This is a browser sample, not total memory, a leak test or an algorithm benchmark.
- Relative luminance ratios from CSS colors were 14.48:1 for primary text, 5.96:1 for muted text on the page, 6.99:1 and 6.24:1 for white on blue and teal, 5.16:1 for disabled text and 13.15:1 for results. These samples do not establish full accessibility compliance.
- LF-normalized runtime files grew from 8,766 to 24,006 bytes. Separate gzip estimates were 4,580 and 10,880 bytes. No external fonts, images or libraries load with the lab.

## Maintenance

Run node --test and repeat the three viewport checks after rendering changes. Validate a blocked goal, overlapping endpoints, a changed weight and malformed links. Check both physical touch and native reduced motion when devices are available. Review the Pages allowlist when adding scripts. Keep previews and browser profiles out of deployment.

## 中文摘要

同图同时间轴，先操作再观察。编辑重算两侧，切换语言保留状态。窄屏纵向排列，默认允许滚动。颜色之外保留虚线、点、字母和路径线。每次界面改动后检查三种宽度、双语、无解、端点重合、链接往返与键盘操作。已通过 Chrome 触摸仿真、减少动态效果媒体查询和 Windows 剪贴板比对。真机与系统开关仍待有设备时复核。
