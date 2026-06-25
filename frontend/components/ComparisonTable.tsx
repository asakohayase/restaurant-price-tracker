import { CompareResponse, PlatformResult } from "@/app/page";

const PLATFORM_LABELS: Record<string, { label: string; color: string }> = {
  doordash: { label: "DoorDash", color: "bg-red-100 text-red-700" },
  ubereats: { label: "Uber Eats", color: "bg-green-100 text-green-700" },
  grubhub: { label: "Grubhub", color: "bg-orange-100 text-orange-700" },
};

function PlatformCard({ result }: { result: PlatformResult }) {
  const meta = PLATFORM_LABELS[result.platform] ?? {
    label: result.platform,
    color: "bg-gray-100 text-gray-700",
  };

  return (
    <div className="bg-white rounded-2xl shadow p-6 flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <span className={`text-sm font-semibold px-3 py-1 rounded-full ${meta.color}`}>
          {meta.label}
        </span>
        {result.data && (
          <span className="text-xs text-gray-400">
            {result.data.estimated_delivery_time}
          </span>
        )}
      </div>

      {result.error && !result.data && (
        <p className="text-sm text-gray-400 italic">Not available on this platform</p>
      )}

      {result.data && (
        <>
          <div className="flex gap-4 text-sm text-gray-600">
            <span>
              Delivery:{" "}
              <strong className="text-gray-900">{result.data.delivery_fee || "—"}</strong>
            </span>
            {result.data.service_fee && (
              <span>
                Service fee:{" "}
                <strong className="text-gray-900">{result.data.service_fee}</strong>
              </span>
            )}
          </div>

          <div className="divide-y divide-gray-100">
            {result.data.menu_items.map((item, i) => (
              <div key={i} className="flex justify-between items-start py-3">
                <div>
                  <p className="text-sm font-medium text-gray-900">{item.name}</p>
                  {item.description && (
                    <p className="text-xs text-gray-400 mt-0.5 line-clamp-1">
                      {item.description}
                    </p>
                  )}
                </div>
                <span className="text-sm font-semibold text-gray-900 ml-4 shrink-0">
                  ${item.price.toFixed(2)}
                </span>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export default function ComparisonTable({ data }: { data: CompareResponse }) {
  return (
    <div className="mt-10">
      <h2 className="text-xl font-semibold text-gray-800 mb-6">
        Results for{" "}
        <span className="text-blue-600">{data.restaurant}</span> in{" "}
        <span className="text-blue-600">{data.location}</span>
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {data.platforms.map((p) => (
          <PlatformCard key={p.platform} result={p} />
        ))}
      </div>
    </div>
  );
}
