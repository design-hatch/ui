import { useState } from "react";
import { NOW } from "../../samples/now";
import { TODOS } from "../../samples/windows-today";
import type { Screens } from "../names";
import { Today } from "../today";
import { addTodo } from "../todos";
import { useKept } from "../use-kept";
import { InWindow } from "./in-window";

function TodayScreen() {
  const [todos, setTodos] = useKept("todos", TODOS);
  const [query, setQuery] = useState("");
  return (
    <InWindow groups={[]} current="today" search={{ value: query, onValueChange: setQuery }}>
      <Today
        todos={todos}
        query={query}
        now={NOW}
        onAdd={(text) => {
          const id = crypto.randomUUID();
          setTodos((all) => addTodo(all, { id, text, done: false }));
          // 正搜着别的，新加的看不见
          setQuery("");
          return id;
        }}
        onDoneChange={(id, done) =>
          setTodos((all) => all.map((one) => (one.id === id ? { ...one, done } : one)))
        }
        onRemove={(id) => setTodos((all) => all.filter((one) => one.id !== id))}
      />
    </InWindow>
  );
}

// 登记主窗口_单栏
export default { 主窗口_单栏: TodayScreen } satisfies Screens;
