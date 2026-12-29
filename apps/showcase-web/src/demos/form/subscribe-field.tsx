import { type FormEvent, useState } from "react";
import { SubscribeField } from "@/components/ui/subscribe-field";
import { White } from "../../row";
import { Surfaces } from "../../surfaces";

const PROMISE = "每月一封，可以随时退订";
const DONE = "订阅成功，下一期会发到你的邮箱";

const stay = (event: FormEvent) => event.preventDefault();

export function SubscribeFieldDemo() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [state, setState] = useState<"idle" | "loading" | "done">("idle");
  return (
    <div className="flex flex-col gap-8">
      <Surfaces>
        {(on) => (
          <>
            <SubscribeField on={on} description={PROMISE} onSubmit={stay} />
            <SubscribeField
              on={on}
              description={PROMISE}
              defaultValue="name@example.com"
              loading
              onSubmit={stay}
            />
            <SubscribeField
              on={on}
              description={PROMISE}
              defaultValue="name@example"
              error="邮箱格式不完整，请检查后重试"
              onSubmit={stay}
            />
            <SubscribeField on={on} success={DONE} description="可以随时退订" />
            <div className="w-62">
              <SubscribeField on={on} description="窄到放不下，按钮换行" onSubmit={stay} />
            </div>
          </>
        )}
      </Surfaces>
      <White>
        <SubscribeField
          on="panel"
          noValidate
          className="max-w-110"
          value={email}
          onValueChange={(next) => {
            setEmail(next);
            setError("");
          }}
          description={state === "done" ? "可以随时退订" : "可以试的：先交不完整的邮箱，再改对"}
          error={error}
          loading={state === "loading"}
          success={state === "done" && DONE}
          onSubmit={(event) => {
            event.preventDefault();
            if (!/^\S+@\S+\.\S+$/.test(email)) {
              setError("邮箱格式不完整，请检查后重试");
              return;
            }
            setState("loading");
            setTimeout(() => setState("done"), 1200);
          }}
        />
      </White>
    </div>
  );
}
