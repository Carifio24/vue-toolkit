/* eslint-disable @typescript-eslint/naming-convention */
import { Meta, StoryObj } from "@storybook/vue3-vite";
import { ref } from "vue";
import { VCard, VSwitch } from "vuetify/components";

import "./stories.css";
import { createTrackingTimer } from "../tracking_timer";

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
      components: {
        VCard,
        VSwitch,
      },
      template: `
        <div>
          <VCard
          >
            <template #text>
              <VSwitch
                v-model="active"
                label="Timer active"
                inset
                color="primary"
              />
              <p>This timer's current total: {{ timeValue }} ms</p>
              <VBtn
                @click="timer.reset()"
              >
                Reset
              </VBtn>
            </template>
          </VCard>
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
  args: {
  },
};
