import { inject, Injectable, signal } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { IpIntel } from "../models/ip-intel.model";

@Injectable({ providedIn: "root" })
export class IpIntelService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = "https://api.ipquery.io";

  // State Signals
  currentIntel = signal<IpIntel | null>(null);
  batchResults = signal<IpIntel[]>([]);

  isLoading = signal<boolean>(false);
  error = signal<string | null>(null);

  fetchCurrentIpIntel(): void {
    this.isLoading.set(true);
    // No IP in URL returns the caller's data
    this.http.get<IpIntel>(`${this.baseUrl}/?format=json`).subscribe({
      next: (data) => {
        this.currentIntel.set(data);
        this.isLoading.set(false);
      },
      error: (err) => {
        this.error.set("Failed to retrieve network intelligence");
        this.isLoading.set(false);
      },
    });
  }

  fetchSpecificIp(ip: string): void {
    this.isLoading.set(true);
    this.http.get<IpIntel>(`${this.baseUrl}/${ip}`).subscribe({
      next: (data) => this.currentIntel.set(data),
      complete: () => this.isLoading.set(false),
    });
  }

  fetchBatchIps(ips: string[]): void {
    if (!ips.length) return;

    this.isLoading.set(true);
    this.error.set(null);

    const query = ips.join(",");

    this.http.get<IpIntel[]>(`${this.baseUrl}/${query}`).subscribe({
      next: (data) => {
        this.batchResults.set(data);
        this.isLoading.set(false);
      },
      error: () => {
        this.error.set("Failed to analyze batch IPs");
        this.isLoading.set(false);
      },
    });
  }
}
