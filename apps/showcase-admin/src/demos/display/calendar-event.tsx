import { CalendarEvent } from "@/components/ui/calendar-event";
import { toast } from "@/components/ui/toast";
import { renderLink } from "../../render-link";
import { Row } from "../../row";

const NAMES = { 1: "工作", 2: "团队", 3: "培训", 4: "个人" } as const;
const TONES = [1, 2, 3, 4] as const;
const open = () => toast.success("点开了日程");

/** 周视图里一小时多高 */
const HOUR = 56;
const FIRST = 9;
const WEEK = [
  {
    day: "周一",
    events: [
      { title: "周会", tone: 1, from: 9, to: 10.5, location: "三楼会议室" },
      { title: "对一下进度", tone: 2, from: 11, to: 11.5, location: "线上" },
      { title: "十五分钟的提醒", tone: 4, from: 13, to: 13.25 },
    ],
  },
  {
    day: "周二",
    events: [
      {
        title: "新功能培训，标题很长放不下的时候省略",
        tone: 3,
        from: 10,
        to: 12,
        location: "大教室",
      },
      { title: "一小时的面谈", tone: 2, from: 13, to: 14, location: "二楼" },
    ],
  },
] as const;

const clock = (hour: number) =>
  `${String(Math.floor(hour)).padStart(2, "0")}:${String((hour % 1) * 60).padStart(2, "0")}`;

export function CalendarEventDemo() {
  return (
    <>
      <Row label="一行，四种颜色">
        {TONES.map((tone) => (
          <CalendarEvent
            key={tone}
            tone={tone}
            title={`${NAMES[tone]}日程`}
            time="10:00"
            calendar={NAMES[tone]}
            onClick={open}
            className="w-38"
          />
        ))}
      </Row>
      <Row label="全天、链接、放不下">
        <CalendarEvent title="全天的不写时间" onClick={open} className="w-38" />
        <CalendarEvent
          title="这一条是链接"
          time="14:00"
          href="/component/calendar-event"
          renderLink={renderLink}
          className="w-38"
        />
        <CalendarEvent title="标题很长放不下时省略" time="15:30" onClick={open} className="w-38" />
        <CalendarEvent title="只展示" time="16:00" className="w-38" />
      </Row>
      <Row label="周视图，按时长定高">
        <div className="grid w-100 grid-cols-2 border-t border-l border-ui-border-subtle">
          {WEEK.map(({ day, events }) => (
            <section
              key={day}
              aria-label={day}
              className="border-r border-b border-ui-border-subtle"
            >
              <h3 className="border-b border-ui-border-subtle p-2 text-ui-sm text-ui-text-secondary">
                {day}
              </h3>
              <div className="relative" style={{ height: 5.5 * HOUR }}>
                {events.map(({ from, to, ...event }) => (
                  <div
                    key={event.title}
                    className="absolute inset-x-1"
                    style={{ top: (from - FIRST) * HOUR, height: (to - from) * HOUR }}
                  >
                    <CalendarEvent
                      type="block"
                      {...event}
                      time={`${clock(from)}–${clock(to)}`}
                      calendar={NAMES[event.tone]}
                      onClick={open}
                    />
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      </Row>
    </>
  );
}
