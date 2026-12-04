<script setup lang="ts">
import { computed, watch } from 'vue';
import { formatTimeAgoIntl, useIntervalFn, useNow } from '@vueuse/core';
import { i18n } from '@/composable/i18n';
import { TooltipPosition } from '@/definitions';
import ToolTip from '@/components/ToolTip.vue';

// component properties
interface Props {
  datetime: Date | number | string | null;
  format?: Intl.RelativeTimeFormatStyle;
  tooltipPosition?: TooltipPosition;
  dataTestid?: string;
}
const props = withDefaults(defineProps<Props>(), {
  format: 'short',
  tooltipPosition: TooltipPosition.Top,
  dataTestid: 'relative-time',
});

// Refresh the relative text periodically so it stays accurate.
const now = useNow({ scheduler: (cb) => useIntervalFn(cb, 30_000) });

// Reset now on date changes, otherwise a fresh date is compared to a stale now and shows up in the future.
watch(() => props.datetime, () => {
  now.value = new Date();
});

const date = computed(() => new Date(props.datetime));
// Null is checked explicitly, since it would otherwise parse to the Unix epoch.
const isValid = computed(() => props.datetime !== null && !isNaN(date.value.getTime()));
const isoString = computed(() => date.value.toISOString());

const relative = computed(() => {
  // Show "now" within a minute, instead of e.g. "in 0 sec." or "12 sec. ago".
  if (Math.abs(date.value.getTime() - now.value.getTime()) < 60_000) {
    return new Intl.RelativeTimeFormat(i18n.locale.value, { style: props.format, numeric: 'auto' }).format(0, 'second');
  }
  return formatTimeAgoIntl(
    date.value,
    {
      locale: i18n.locale.value,
      // Always use numbers, since words like "yesterday" are calendar based and can be off by one.
      relativeTimeFormatOptions: { style: props.format, numeric: 'always' },
      // Keep the spacing from Intl, which differs per locale and format.
      insertSpace: false,
    },
    now.value,
  );
});

const absolute = computed(() => new Intl.DateTimeFormat(
  i18n.locale.value,
  { dateStyle: 'long', timeStyle: 'long' },
).format(date.value));
</script>

<template>
  <tool-tip v-if="isValid" :position="tooltipPosition" :data-testid="`${dataTestid}-tooltip`">
    <template #default="{ tooltipId }">
      <time :datetime="isoString" tabindex="0" :aria-describedby="tooltipId" :data-testid="dataTestid">
        {{ relative }}
      </time>
    </template>
    <template #content>{{ absolute }}</template>
  </tool-tip>
</template>

<style scoped>
time {
  text-decoration: underline dotted;
  cursor: help;
}
</style>
