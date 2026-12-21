/* eslint-disable @typescript-eslint/naming-convention */
import { Meta, StoryContext, StoryObj } from "@storybook/vue3-vite";
import { expect, userEvent, waitFor, within } from "@storybook/test";
import { ref, type Ref } from "vue";

import "./stories.css";
import { createTrackingTimer, createValuesTrackingTimer } from "../tracking_timer";

const meta: Meta = {
  title: "Vue Toolkit/Utilities/Timers",
};

export default meta;
type Story = StoryObj;
type Args = Story["args"];

export const Timer: Story = {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  render: (args: any) => {
    const active = ref(false);
    const timer = createTrackingTimer({ active });
    const timeValue = ref(0);

    return {
      components: {},
      template: `
        <div>
          <v-card>
            <template #text>
              <v-switch
                v-model="active"
                label="Timer active"
                inset
                color="primary"
              />
              <p>The timer's current total: {{ timeValue }} ms</p>
              <v-btn
                class="ma-5"
                @click="timer.reset()"
                color="warning"
              >
                Reset
              </v-btn>
            </template>
          </v-card>
        </div>
      `,
      setup() {
        setInterval(() => {
          timeValue.value = timer.getTotalTime();
        }, 50);
        return { args, active, timer, timeValue };
      },
    };
  },
  args: {},
};

const OPTIONS = ["A", "B", "C", "D"] as const;
type Option = typeof OPTIONS[number];
type ValuesTracking = ReturnType<typeof createValuesTrackingTimer<Option | null>>;
interface TimeItem {
  option: Option | null;
  time: number;
}

type ValuesTimerLoaded = {
  value: Ref<Option | null>;
  tableTimes: Ref<TimeItem[]>;
  tracking: ValuesTracking,
}

const valuesTimerLoader = async (): Promise<ValuesTimerLoaded> => {
  const value = ref<Option | null>(null);
  const tracking = createValuesTrackingTimer({
    reference: value,
    trackNullish: false,
  });
  return {
    value,
    tableTimes: ref<TimeItem[]>([]),
    tracking,
  };
};

function getValuesTimerLoaded(ctx: { loaded: Record<string,any> }) {
  return ctx.loaded as ValuesTimerLoaded;
}

function tableDataFromTimes(
  value: Ref<Option | null>,
  tracking: ValuesTracking,
): TimeItem[] {
  const { timer, getTime } = tracking;
  const timeData: TimeItem[] = [];
  let gotCurrent = false;
  for (const option of OPTIONS) {
    const time = getTime(option);
    if (time == undefined) {
      continue;
    }
    const current = (option == value.value);
    if (current) {
      gotCurrent = true;
    }
    timeData.push({ option, time });
  }

  if (!gotCurrent && value.value) {
    timeData.push({ option: value.value, time: timer.getTotalTime() });
  }

  timeData.sort((itemA, itemB) => {
    if (itemA.option == null && itemB.option == null) return 0;
    if (itemA.option == null) return 1;
    if (itemB.option == null) return -1;
    return itemA.option.localeCompare(itemB.option);
  });

  return timeData;
}

export const ValuesTimer: Story = {

  loaders: [],
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  render: (args, ctx) => {
    const { value, tableTimes, tracking } = getValuesTimerLoaded(ctx);
    const { timer, reset } = tracking;

    function resetData() {
       reset();
       tableTimes.value = [];
     }

    return {
      components: {},
      template: `
        <div>
          <v-card>
            <template #text>
              <v-btn-toggle
                v-model="value"
                color="primary"
                rounded="0"
                mandatory
                border
                divided
              >
                <v-btn
                  v-for="(option, index) in [...options, null]"
                  :key="index"
                  :value="option"
                  :color="option ? 'primary' : 'error'"
                >
                  {{ option ?? "None" }}
                </v-btn>
              </v-btn-toggle>
              <div>
                <v-btn
                  class="ma-5"
                  color="warning"
                  @click="resetData"
                >
                  Reset
                </v-btn>
              </div>
              <v-table>
                <thead>
                  <tr>
                    <th>Value</th>
                    <th>Total time</th>
                  </tr>
                </thead>
                <tbody>
                  <tr
                    v-for="(item, index) in tableTimes"
                    :key="index"
                  >
                    <td>{{ item.option }}</td>
                    <td>{{ item.time }} ms</td>
                  </tr>
                </tbody>
              </v-table>
            </template>
          </v-card>
        </div>
      `,
      setup() {
        setInterval(() => {
          tableTimes.value = tableDataFromTimes(value, tracking);
        }); 
        return { args, options: OPTIONS, resetData, tableTimes, timer, value };
      },
    };
  },
  args: {},
  play: async (context: StoryContext<Args>) => {
    const { value, tableTimes, tracking } = getValuesTimerLoaded(context);
    const canvasElement = context.canvasElement;
    const canvas = within(canvasElement);
    const table = document.querySelector(".v-table tbody");

    function getTableRow(rowIndex: number): HTMLTableRowElement | null {
      return table?.querySelectorAll("tr")[rowIndex] ??  null;
    }

    function getTableValue(rowIndex: number): number {
      const row = getTableRow(rowIndex);
      if (!row) { return NaN; }
      const cell = row?.querySelectorAll("td")[1];
      return Number(cell?.textContent);
    }

    value.value = "B";
    setTimeout(() => {
    });
    
  },
};
