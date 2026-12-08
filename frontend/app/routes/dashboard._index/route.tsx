import StatsCard from "./statsCard";
import DashboardChart from "./dashboardCharts";
import DealerProfileCard from "./dealerProfileCard";
import RecentActivities from "./recentActivities";

import { getAdminDashboardStats, getAllUserActivities, getRecentUsers } from "~/service/admin.server";
import {
  getDealerDashboardActivities,
  getDealerDashboardStats,
  getDealerProfileCardData,
} from "~/service/dealer.server";

import { verifyJwtToken } from "~/utils/jwt.server";
import { getAuthToken } from "~/utils/authHelpers";

import { json, redirect, useLoaderData } from "@remix-run/react";
import AdminOverview from "../dashboard.adminOverview/route";
import { FaCar, FaCarSide, FaStar, FaCheckCircle } from "react-icons/fa";


type DashboardStats = {
  totalListings: number;
  availableListings: number;
  soldListings: number;
  reviewCount: number;
};

export default function DashboardIndex() {
  const data = useLoaderData<typeof loader>();


  // 1. ERROR HANDLING: If the loader returned an error, display it to the user.
  if ("error" in data) {
    return <ErrorState message={data.error} />;
  }

  // 2. ADMIN VIEW: Handled entirely by AdminOverview
  if (data.role === "admin" && "adminStats" in data) {
    return (
      <AdminOverview
        stats={data.adminStats}
        recentUsers={data.recentUsers}
        activities={data.activities}
      />
    );
  }

  // 3. DEALER VIEW: Narrow the loader result before accessing dealer-only fields.
  if (!("stats" in data)) {
    return null;
  }


  // 4. DEALER VIEW: Render the dealer dashboard with stats, activities, and profile data.
  const { stats, activities, profileData } = data;
  const statsCardData = [
    {
      title: "Total Listings",
      value: stats?.totalListings ?? 0,
      icon: <FaCar className="text-red-500" size={26} />,
      color: "bg-yellow",
    },
    {
      title: "Active Listings",
      value: stats?.availableListings ?? 0,
      icon: <FaCarSide className="text-green-600" size={26} />,
      color: "bg-green-100",
    },
    {
      title: "Cars Sold",
      value: stats?.soldListings ?? 0,
      icon: <FaCheckCircle className="text-yellow" size={26} />,
      color: "bg-yellow",
    },
    {
      title: "Customer Reviews",
      value: stats?.reviewCount ?? 0,
      icon: <FaStar className="text-blue-500" size={26} />,
      color: "bg-blue-100",
    },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <div className="flex flex-col gap-6 sm:gap-8">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-4">
          {statsCardData.map((item, i) => (
            <StatsCard
              key={i}
              title={item.title}
              value={item.value}
              icon={item.icon}
            />
          ))}
        </div>

        <div className="grid grid-cols-1 gap-6 sm:gap-8 lg:grid-cols-3">
          <div className="w-full lg:col-span-2">
            <DashboardChart />
          </div>
          <div className="w-full lg:col-span-1">
            <DealerProfileCard profileData={profileData} />
          </div>
        </div>

        <div className="w-full">
          <RecentActivities activities={activities} />
        </div>
      </div>
    </div>
  );
}

export const loader = async ({ request }: { request: Request }) => {
  const token = getAuthToken(request);
  if (!token) return redirect("/auth/login");

  const verifiedToken = verifyJwtToken(token);
  if (!verifiedToken) return redirect("/auth/login");

  const role = verifiedToken.role || "user";

  try {
    if (role === "admin") {
      const [adminStatsResponse, recentUsersData, activitiesData] =
        await Promise.all([
          getAdminDashboardStats(request),
          getRecentUsers(request),
          getAllUserActivities(request),
        ]);

      return json({
        role: "admin",
        // Extract the nested .data property from your Express JSON response
        adminStats: adminStatsResponse?.data || adminStatsResponse || {},
        recentUsers: recentUsersData?.data || [],
        activities: activitiesData?.data?.activities || [],
      });
    }

    const [stats, activitiesData, profileData] = await Promise.all([
      getDealerDashboardStats(request),
      getDealerDashboardActivities(request),
      getDealerProfileCardData(request),
    ]);

    return json({
      role: "agent",
      stats: stats as DashboardStats,
      activities: activitiesData?.data || [],
      profileData: profileData?.data || {},
    });
  } catch (error) {
    console.error("Dashboard loader error", error);
    return json({ error: "Failed to load dashboard data" }, { status: 500 });
  }
};


type ErrorStateProps = {
  message: string;
  title?: string;
  description?: string;
};

function ErrorState({
  message,
  title = "Couldn't load the dashboard",
  description = "Something went wrong while fetching your data. Please try again.",
}: ErrorStateProps) {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-7xl items-center justify-center p-4 sm:p-6">
      <div
        role="alert"
        className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-lg sm:p-8"
      >
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-50 ring-8 ring-red-50/50">
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.8}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-7 w-7 text-red-600"
          >
            <path d="M12 9v4m0 4h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" />
          </svg>
        </div>

        <h2 className="mt-5 text-lg font-semibold text-slate-900 sm:text-xl">{title}</h2>
        <p className="mt-2 text-sm text-slate-500">{description}</p>

        <p className="mt-4 break-words rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {message}
        </p>

        <a
          href=""
          className="mt-6 inline-flex w-full items-center justify-center rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-slate-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 sm:w-auto"
        >
          Try again
        </a>
      </div>
    </div>
  );
}
