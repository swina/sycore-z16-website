<script setup lang="ts">
import { ref } from 'vue';
import {
  CORE_SPECIFICATIONS,
  INSERT_FX_ALGORITHMS,
  MIDI_IMPLEMENTATION_CHART,
  ZPLANE_FILTER_MODELS,
} from '../data/z16Data';

type SpecTab = 'core' | 'filters' | 'fx' | 'midi';

const activeTab = ref<SpecTab>('core');

const tabs: Array<{ id: SpecTab; label: string }> = [
  { id: 'core', label: 'Core Specs (12)' },
  { id: 'filters', label: 'Z-Plane & Ladder (11)' },
  { id: 'fx', label: 'Insert FX (8)' },
  { id: 'midi', label: 'MIDI Chart' },
];
</script>

<template>
  <section id="specifications" class="border-b border-slate-800/80 bg-[#070A10] py-20 lg:py-28">
    <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <div class="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <div class="max-w-2xl">
          <p class="font-mono text-xs text-amber-500">Technical Reference</p>
          <h2 class="mt-2 font-display text-3xl font-bold tracking-tight text-white text-balance sm:text-4xl">
            Engine specifications and DSP catalog.
          </h2>
          <p class="mt-3 text-base text-slate-400">
            Complete voice architecture, spectral filter models, per-preset insert processors,
            and standard MIDI controller assignments.
          </p>
        </div>

        <!-- Tab Selector -->
        <div
          class="inline-flex flex-wrap items-center gap-1 rounded-md border border-slate-800 bg-[#0D1119] p-1"
          role="tablist"
          aria-label="Specification tables"
        >
          <button
            v-for="tab in tabs"
            :key="tab.id"
            type="button"
            role="tab"
            :aria-selected="activeTab === tab.id"
            :class="[
              'min-h-9 rounded px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-amber-500',
              activeTab === tab.id
                ? 'bg-slate-800 text-amber-400'
                : 'text-slate-400 hover:text-slate-200',
            ]"
            @click="activeTab = tab.id"
          >
            {{ tab.label }}
          </button>
        </div>
      </div>

      <!-- Hairline-Divided Data Tables -->
      <div class="mt-8 overflow-hidden rounded-lg border border-slate-800 bg-[#0B0F17]">
        <!-- Tab 1: Core Specifications -->
        <div v-if="activeTab === 'core'" class="overflow-x-auto">
          <table class="w-full border-collapse text-left text-sm">
            <thead>
              <tr class="border-b border-slate-800 bg-[#0D121C] font-mono text-xs text-slate-400">
                <th class="px-6 py-3.5 font-medium">Subsystem</th>
                <th class="px-5 py-3.5 font-medium">Specification</th>
                <th class="px-6 py-3.5 font-medium">Implementation Detail</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-800/80">
              <tr
                v-for="row in CORE_SPECIFICATIONS"
                :key="row.spec"
                class="transition-colors hover:bg-slate-900/60"
              >
                <td class="px-6 py-3.5 font-medium text-white whitespace-nowrap">{{ row.spec }}</td>
                <td class="px-5 py-3.5 font-mono text-xs tabular-nums text-amber-400 whitespace-nowrap">
                  {{ row.value }}
                </td>
                <td class="px-6 py-3.5 text-slate-300">{{ row.notes }}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Tab 2: Z-Plane Filter Models -->
        <div v-else-if="activeTab === 'filters'" class="overflow-x-auto">
          <table class="w-full border-collapse text-left text-sm">
            <thead>
              <tr class="border-b border-slate-800 bg-[#0D121C] font-mono text-xs text-slate-400">
                <th class="px-6 py-3.5 font-medium">OLED Code</th>
                <th class="px-5 py-3.5 font-medium">Filter Model</th>
                <th class="px-6 py-3.5 font-medium">Sonic Character</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-800/80">
              <tr
                v-for="model in ZPLANE_FILTER_MODELS"
                :key="model.id"
                class="transition-colors hover:bg-slate-900/60"
              >
                <td class="px-6 py-3.5 font-mono text-xs font-semibold text-emerald-400 whitespace-nowrap">
                  {{ model.code }}
                </td>
                <td class="px-5 py-3.5 font-medium text-white whitespace-nowrap">{{ model.name }}</td>
                <td class="px-6 py-3.5 text-slate-300">{{ model.character }}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Tab 3: Insert FX Algorithms -->
        <div v-else-if="activeTab === 'fx'" class="overflow-x-auto">
          <table class="w-full border-collapse text-left text-sm">
            <thead>
              <tr class="border-b border-slate-800 bg-[#0D121C] font-mono text-xs text-slate-400">
                <th class="px-6 py-3.5 font-medium">Insert FX Algorithm</th>
                <th class="px-5 py-3.5 font-medium">Param 1</th>
                <th class="px-5 py-3.5 font-medium">Param 2</th>
                <th class="px-6 py-3.5 font-medium">Param 3</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-800/80">
              <tr
                v-for="fx in INSERT_FX_ALGORITHMS"
                :key="fx.name"
                class="transition-colors hover:bg-slate-900/60"
              >
                <td class="px-6 py-3.5 font-medium text-white whitespace-nowrap">{{ fx.name }}</td>
                <td class="px-5 py-3.5 font-mono text-xs tabular-nums text-slate-300 whitespace-nowrap">
                  {{ fx.param1 }}
                </td>
                <td class="px-5 py-3.5 font-mono text-xs tabular-nums text-slate-300 whitespace-nowrap">
                  {{ fx.param2 }}
                </td>
                <td class="px-6 py-3.5 font-mono text-xs tabular-nums text-slate-300 whitespace-nowrap">
                  {{ fx.param3 }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Tab 4: MIDI Implementation Chart -->
        <div v-else class="overflow-x-auto">
          <table class="w-full border-collapse text-left text-sm">
            <thead>
              <tr class="border-b border-slate-800 bg-[#0D121C] font-mono text-xs text-slate-400">
                <th class="px-6 py-3.5 font-medium">MIDI Message</th>
                <th class="px-5 py-3.5 font-medium">Assignment</th>
                <th class="px-6 py-3.5 font-medium">Engine Response</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-800/80">
              <tr
                v-for="row in MIDI_IMPLEMENTATION_CHART"
                :key="row.message"
                class="transition-colors hover:bg-slate-900/60"
              >
                <td class="px-6 py-3.5 font-medium text-white whitespace-nowrap">{{ row.message }}</td>
                <td class="px-5 py-3.5 font-mono text-xs tabular-nums text-amber-400 whitespace-nowrap">
                  {{ row.cc }}
                </td>
                <td class="px-6 py-3.5 text-slate-300">{{ row.behavior }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </section>
</template>
