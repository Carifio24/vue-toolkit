/* eslint-disable @typescript-eslint/naming-convention */
import { Meta, StoryObj } from "@storybook/vue3-vite";
import { ref } from "vue";

import "./stories.css";
import { createTrackingTimer, createValuesTrackingTimer } from "../tracking_timer";

const meta: Meta = {
  tags: ["autodocs"],
  title: "Vue Toolkit/Utilities/Timers",
};

export default meta;
type Story = StoryObj;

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
              <p>This timer's current total: {{ timeValue }} ms</p>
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

type Option = "A" | "B" | "C" | "D";
interface TimeItem {
  option: Option | null;
  time: number;
}

export const ValueTimer: Story = {

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  render: (args: any) => {
    const value = ref<Option | null>(null);
    const options: Option[] = ["A", "B", "C", "D"];

    const { timer, getTime, reset } = createValuesTrackingTimer({
      reference: value,
      trackNullish: false,
    });
    const tableTimes = ref<TimeItem[]>([]);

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
              >
                <v-btn
                  v-for="(option, index) in [...options, null]"
                  :key="index"
                  :value="option"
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
          const timeData: TimeItem[] = [];
          let gotCurrent = false;
          for (const option of options) {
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

          tableTimes.value = timeData;
        });

        function resetData() {
          reset();
          tableTimes.value = [];
        }

        return { args, options, resetData, tableTimes, timer, value };
      },
    };
  },
  args: {},
};
