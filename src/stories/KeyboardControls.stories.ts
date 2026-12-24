/* eslint-disable @typescript-eslint/naming-convention */

import { Meta, StoryObj } from "@storybook/vue3-vite";
import { engineStore, WWTComponent } from "@wwtelescope/engine-pinia";

import "./stories.css";
import { WWTKeyboardControlHandler } from "../keyboard";

const meta: Meta = {
  tags: ["autodocs"],
  title: "Vue Toolkit/Utilities/Keyboard Controls",
};

export default meta;
type Story = StoryObj;

export const Primary: Story = {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  render: (args: any) => {
    const store = engineStore();
    const handler = new WWTKeyboardControlHandler(store);

    return {
      components: { WWTComponent },
      template: `
        <div class="position-relative" style="width: 1000px; height: 500px; position: relative;">
          <WWTComponent
            wwtNamespace="storybook"
            style="position: absolute; top: 0; left: 0;"
          />
        </div>
      `,
      setup() {
        return { args, handler, store };
      },
    };
  },
  args: {},
};
