"use client";

import { useState } from "react";
import SearchForm from "@/components/SearchForm";
import ComparisonTable from "@/components/ComparisonTable";

export type MenuItem = {
  name: string;
  price: number;
  description?: string;
};

export type PlatformResult = {
  platform: string;
  data: {
    restaurant_name: string;
    delivery_fee: string;
    service_fee: string;
    estimated_delivery_time: string;
    menu_items: MenuItem[];
  } | null;
  error: string | null;
};

export type CompareResponse = {
  restaurant: string;
  location: string;
  platforms: PlatformResult[];
};

export default function Home() {
  const [result, setResult] = useState<CompareResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSearch(restaurant: string, location: string) {
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await fetch(
        `http://localhost:8000/api/compare?restaurant=${encodeURIComponent(restaurant)}&location=${encodeURIComponent(location)}`
      );
      if (!res.ok) {
        const body = await res.json();
        throw new Error(body.detail || "Something went wrong");
      }
      const data: CompareResponse = await res.json();
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="max-w-5xl mx-auto px-4 py-12">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Restaurant Price Tracker
          </h1>
          <p className="text-gray-500 text-lg">
            Compare menu prices and fees across DoorDash, Uber Eats, and Grubhub
          </p>
        </div>

        <SearchForm onSearch={handleSearch} loading={loading} />

        {loading && (
          <div className="mt-12 text-center">
            <div className="inline-block h-10 w-10 animate-spin rounded-full border-4 border-blue-500 border-t-transparent" />
            <p className="mt-4 text-gray-500">
              Checking prices across platforms — this takes about 30–60 seconds...
            </p>
          </div>
        )}

        {error && (
          <div className="mt-8 rounded-lg bg-red-50 border border-red-200 p-4 text-red-700">
            {error}
          </div>
        )}

        {result && !loading && <ComparisonTable data={result} />}
      </div>
    </main>
  );
}
