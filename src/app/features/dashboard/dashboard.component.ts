import { Component, computed, inject, OnInit, signal } from "@angular/core";
import { IpIntelService } from "../../core/services/ip-intel.service";
import { ThemeService } from "../../core/services/theme.service";
import { DatePipe } from "@angular/common";

@Component({
  selector: "app-dashboard",
  standalone: true,
  template: `
    <div
      class="min-h-screen bg-zinc-50 dark:bg-[#0a0a0a] text-zinc-900 dark:text-zinc-300 font-mono p-4 md:p-8 transition-colors duration-300"
    >
      <div class="max-w-6xl mx-auto flex justify-between items-center mb-8">
        <h1 class="text-xs font-bold tracking-[0.4em] text-zinc-500 uppercase">
          System // Network_Scout
        </h1>
        <button
          (click)="themeService.toggleDark()"
          class="px-4 py-2 border border-zinc-300 dark:border-zinc-800 text-[10px] hover:bg-zinc-200 dark:hover:bg-zinc-900 transition-colors"
        >
          {{ themeService.isDark() ? "LIGHT MODE" : "DARK MODE" }}
        </button>
      </div>

      <div class="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <div
          class="border border-zinc-200 dark:border-zinc-800 p-4 bg-white dark:bg-zinc-900/30"
        >
          <p class="text-[10px] text-zinc-500 mb-1 uppercase">Risk_Level</p>
          <p
            class="text-xl font-bold"
            [class.text-emerald-500]="(data()?.risk?.risk_score || 0) < 20"
          >
            {{ data()?.risk?.risk_score }}%
            {{ (data()?.risk?.risk_score || 0) < 20 ? "SAFE" : "WARNING" }}
          </p>
        </div>
        <div
          class="border border-zinc-200 dark:border-zinc-800 p-4 bg-white dark:bg-zinc-900/30"
        >
          <p class="text-[10px] text-zinc-500 mb-1 uppercase">ASN_Source</p>
          <p class="text-xl font-bold uppercase">
            {{ data()?.isp?.asn || "---" }}
          </p>
        </div>
        <div
          class="border border-zinc-200 dark:border-zinc-800 p-4 bg-white dark:bg-zinc-900/30"
        >
          <p class="text-[10px] text-zinc-500 mb-1 uppercase">Timezone</p>
          <p class="text-xl font-bold truncate">
            {{ data()?.location?.timezone || "---" }}
          </p>
        </div>
        <div
          class="border border-zinc-200 dark:border-zinc-800 p-4 bg-white dark:bg-zinc-900/30"
        >
          <p class="text-[10px] text-zinc-500 mb-1 uppercase">Local_Time</p>
          <p class="text-xl font-bold">
            {{ data()?.location?.localtime | date: "HH:mm:ss" }}
          </p>
        </div>
      </div>

      <main
        class="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8"
      >
        <div class="lg:col-span-2 space-y-8">
          <div
            class="border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/20 p-8 relative overflow-hidden"
          >
            <div
              class="absolute top-0 right-0 p-2 text-[8px] bg-zinc-100 dark:bg-zinc-800 text-zinc-500"
            >
              PRIMARY_GATEWAY
            </div>
            <h2
              class="text-zinc-500 dark:text-zinc-600 text-xs tracking-widest mb-4"
            >
              CURRENT_PUBLIC_IP
            </h2>
            <div
              class="text-5xl md:text-8xl font-black text-zinc-900 dark:text-white tracking-tighter mb-6"
            >
              {{ loading() ? "SCANNING..." : data()?.ip }}
            </div>
            <div class="flex flex-wrap gap-4">
              <span
                class="border border-emerald-500/30 bg-emerald-500/5 px-3 py-1 text-emerald-600 dark:text-emerald-500 text-xs uppercase"
              >
                ISP: {{ data()?.isp?.isp }}
              </span>
              <span
                class="border border-zinc-300 dark:border-zinc-700 px-3 py-1 text-zinc-500 dark:text-zinc-400 text-xs uppercase"
              >
                LOC: {{ data()?.location?.city }},
                {{ data()?.location?.country_code }}
              </span>
            </div>
          </div>
          <div
            class="border border-zinc-200 dark:border-zinc-800 p-6 bg-white dark:bg-transparent"
          >
            <h3
              class="text-xs font-bold mb-4 flex items-center gap-2 dark:text-white"
            >
              <span class="w-2 h-2 bg-emerald-500"></span>
              BATCH_IP_SCANNER (LIMIT: 10,000)
            </h3>

            <!-- TEXTAREA -->
            <textarea
              [value]="ipInputValue()"
              (input)="ipInputValue.set($any($event.target).value)"
              class="w-full h-32 bg-zinc-50 dark:bg-black border border-zinc-200 dark:border-zinc-800 p-4 text-xs focus:border-emerald-500 outline-none transition-colors dark:text-zinc-300"
              placeholder="Paste multiple IPs here (comma separated)..."
            >
            </textarea>

            <!-- CONTADOR -->
            <div class="text-[10px] text-zinc-400 mt-2">
              {{ ipCount() }} IPs detectadas
            </div>

            <!-- BOTÓN -->
            <button
              (click)="handleAnalyze()"
              [disabled]="loading()"
              class="mt-4 w-full bg-zinc-900 dark:bg-zinc-100 text-white dark:text-black py-4 text-xs font-bold 
           hover:bg-emerald-600 dark:hover:bg-emerald-500 hover:text-white 
           transition-all uppercase disabled:opacity-50"
            >
              {{ loading() ? "SCANNING..." : "Analyze Network Batch" }}
            </button>

            <!-- ERROR -->
            @if (error()) {
              <div class="mt-3 text-xs text-red-500">
                {{ error() }}
              </div>
            }

            <!-- RESULTADOS -->
            @if (ipIntelService.batchResults().length > 0) {
              <div
                class="mt-6 border border-zinc-200 dark:border-zinc-800 max-h-64 overflow-auto text-xs"
              >
                @for (item of ipIntelService.batchResults(); track item.ip) {
                  <div
                    class="p-3 border-b border-zinc-100 dark:border-zinc-800 flex justify-between items-center"
                  >
                    <div>
                      <div class="font-bold text-zinc-900 dark:text-white">
                        {{ item.ip }}
                      </div>
                      <div class="text-[10px] text-zinc-500">
                        {{ item?.location?.country }} • {{ item?.isp?.isp }}
                      </div>
                    </div>

                    <!-- RISK -->
                    <div
                      class="text-[10px] px-2 py-1 border"
                      [class.border-emerald-500]="
                        (item?.risk?.risk_score || 0) < 20
                      "
                      [class.text-emerald-500]="
                        (item?.risk?.risk_score || 0) < 20
                      "
                      [class.border-red-500]="
                        (item?.risk?.risk_score || 0) >= 20
                      "
                      [class.text-red-500]="(item?.risk?.risk_score || 0) >= 20"
                    >
                      {{ item?.risk?.risk_score }}%
                    </div>
                  </div>
                }
              </div>
            }
          </div>
        </div>

        <div class="space-y-8">
          <div
            class="border border-zinc-200 dark:border-zinc-800 p-6 bg-white dark:bg-transparent"
          >
            <h3 class="text-xs font-bold mb-6 border-b border-zinc-800 pb-2">
              INTELLIGENCE_REPORT
            </h3>
            <ul class="space-y-4 text-xs">
              <li class="flex justify-between">
                <span class="text-zinc-500">MOBILE_DATA</span>
                <span class="font-bold">{{
                  data()?.risk?.is_mobile ? "TRUE" : "FALSE"
                }}</span>
              </li>
              <li class="flex justify-between">
                <span class="text-zinc-500">VPN_DETECTED</span>
                <span class="font-bold text-emerald-500">{{
                  data()?.risk?.is_vpn ? "TRUE" : "FALSE"
                }}</span>
              </li>
              <li class="flex justify-between">
                <span class="text-zinc-500">TOR_EXIT_NODE</span>
                <span class="font-bold">{{
                  data()?.risk?.is_tor ? "TRUE" : "FALSE"
                }}</span>
              </li>
              <li class="flex justify-between">
                <span class="text-zinc-500">DATACENTER_IP</span>
                <span class="font-bold">{{
                  data()?.risk?.is_datacenter ? "TRUE" : "FALSE"
                }}</span>
              </li>
            </ul>

            <div class="mt-8 pt-6 border-t border-zinc-800 text-center">
              <p class="text-[10px] text-zinc-500 mb-2 uppercase">
                Risk Score Assessment
              </p>
              <div class="text-4xl font-bold">
                {{ data()?.risk?.risk_score }}
                <span class="text-sm text-zinc-600">/ 100</span>
              </div>
            </div>
          </div>
        </div>
      </main>

      <footer
        class="mt-auto border-t border-zinc-200 dark:border-zinc-800 bg-(--scout-surface) transition-colors duration-300"
      >
        <div class="max-w-6xl mx-auto px-6 py-10">
          <div class="grid grid-cols-1 md:grid-cols-3 gap-12 items-start">
            <div class="space-y-4">
              <div class="flex items-center gap-2">
                <div class="w-2 h-2 bg-(--scout-accent) animate-pulse"></div>
                <span class="text-xs font-bold tracking-[0.3em] uppercase"
                  >Net_Scout // v1.0.4</span
                >
              </div>
              <p
                class="text-[10px] text-(--scout-muted) leading-relaxed max-w-50"
              >
                HIGH-PRECISION NETWORK INTELLIGENCE TERMINAL. MONITORED DATA
                STREAMS 24/7.
              </p>
            </div>

            <div class="space-y-4">
              <h4
                class="text-[10px] font-bold text-zinc-400 uppercase tracking-widest"
              >
                Resources
              </h4>
              <ul class="text-[11px] space-y-2 text-(--scout-muted) font-mono">
                <li
                  class="hover:text-(--scout-accent) cursor-pointer transition-colors"
                >
                  >> DOCUMENTATION
                </li>
                <li
                  class="hover:text-(--scout-accent) cursor-pointer transition-colors"
                >
                  >> SYSTEM_LOGS
                </li>
                <li
                  class="hover:text-(--scout-accent) cursor-pointer transition-colors"
                >
                  >> GITHUB_REPO
                </li>
              </ul>
            </div>

            <div class="md:text-right space-y-4">
              <h4
                class="text-[10px] font-bold text-zinc-400 uppercase tracking-widest"
              >
                Data_Source
              </h4>
              <div class="inline-block group">
                <a
                  href="https://ipquery.io"
                  target="_blank"
                  class="flex flex-col md:items-end group-hover:opacity-80 transition-opacity"
                >
                  <span
                    class="text-xs font-bold text-(--scout-foreground) tracking-tighter"
                    >POWERED BY IPQUERY.IO</span
                  >
                  <span class="text-[9px] text-(--scout-accent) font-mono"
                    >ENCRYPTED_API_CONNECTION</span
                  >
                </a>
              </div>
            </div>
          </div>

          <div
            class="mt-12 pt-6 border-t border-zinc-100 dark:border-zinc-800/50 flex flex-col md:flex-row justify-between gap-4"
          >
            <p class="text-[9px] text-zinc-400 uppercase tracking-widest">
              &copy; 2026 DESIGNED_BY_URTAAV // NO_RIGHTS_RESERVED.
            </p>
          </div>
        </div>
      </footer>
    </div>
  `,
  imports: [DatePipe],
})
export class DashboardComponent implements OnInit {
  // Inject service
  protected readonly ipIntelService = inject(IpIntelService);
  protected readonly themeService = inject(ThemeService);

  // Expose signals to template
  readonly data = this.ipIntelService.currentIntel;
  readonly loading = this.ipIntelService.isLoading;
  readonly error = this.ipIntelService.error;

  results = signal<any[]>([]);
  ipInputValue = signal<string>("");

  ipCount = computed(() => {
    const value = this.ipInputValue();

    if (!value) return 0;

    // Count IPs based on splitting by commas or whitespace, trimming, and filtering out empty entries
    return value
      .split(/[\s,]+/)
      .map((v) => v.trim())
      .filter((v) => v.length > 0).length;
  });


  ngOnInit(): void {
    this.ipIntelService.fetchCurrentIpIntel();
  }

  handleTraceExecution(ip: string): void {
    if (ip) this.ipIntelService.fetchSpecificIp(ip);
  }

  handleAnalyze(): void {
    const raw = this.ipInputValue();

    if (!raw) {
      this.ipIntelService.error.set("Enter at least one IP address");
      return;
    }

    //Process input: split by commas or whitespace, trim, and filter out empty entries
    const ips = raw
      .split(/[\s,]+/)
      .map((ip) => ip.trim())
      .filter((ip) => ip.length > 0);

    if (!ips.length) {
      this.ipIntelService.error.set("Invalid format");
      return;
    }

    if (ips.length > 10000) {
      this.ipIntelService.error.set("Maximum 10,000 IPs");
      return;
    }

    this.ipIntelService.fetchBatchIps(ips);

   
    this.ipInputValue.set("");
  }
}
