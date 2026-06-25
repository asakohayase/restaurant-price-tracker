"use client";

import { useState } from "react";

type Props = {
  onSearch: (restaurant: string, location: string) => void;
  loading: boolean;
};

export default function SearchForm({ onSearch, loading }: Props) {
  const [restaurant, setRestaurant] = useState("");
  const [location, setLocation] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (restaurant.trim() && location.trim()) {
      onSearch(restaurant.trim(), location.trim());
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col sm:flex-row gap-3 bg-white rounded-2xl shadow p-4"
    >
      <input
        type="text"
        placeholder="Restaurant name (e.g. Chipotle)"
        value={restaurant}
        onChange={(e) => setRestaurant(e.target.value)}
        disabled={loading}
        required
        className="flex-1 rounded-lg border border-gray-200 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 disabled:opacity-50"
      />
      <input
        type="text"
        placeholder="Location (e.g. San Francisco, CA)"
        value={location}
        onChange={(e) => setLocation(e.target.value)}
        disabled={loading}
        required
        className="flex-1 rounded-lg border border-gray-200 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 disabled:opacity-50"
      />
      <button
        type="submit"
        disabled={loading || !restaurant.trim() || !location.trim()}
        className="rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        {loading ? "Searching..." : "Compare"}
      </button>
    </form>
  );
}
