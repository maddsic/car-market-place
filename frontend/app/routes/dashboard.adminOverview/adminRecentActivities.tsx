import { Card, CardHeader, CardContent, CardTitle } from "~/components/ui/card";
import { motion } from "framer-motion";
import { FaCarSide, FaEdit, FaTrashAlt } from "react-icons/fa";

export type AdminActivity = {
  activityId: string;
  action: "CREATED" | "UPDATED" | "DELETED";
  description: string;
  createdAt: string;
  user?: { userId: string; username: string } | null;
};

const ACTIONS = {
  CREATED: { verb: "added", Icon: FaCarSide, style: "bg-green-50 text-green-600" },
  UPDATED: { verb: "updated", Icon: FaEdit, style: "bg-blue-50 text-blue-600" },
  DELETED: { verb: "removed", Icon: FaTrashAlt, style: "bg-red-50 text-red-600" },
};

export default function AdminRecentActivities({
  activities = [],
}: {
  activities?: AdminActivity[];
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <Card className="border border-gray-200 shadow-md">
        <CardHeader>
          <CardTitle className="text-lg font-semibold text-primary">
            Recent User Activities
          </CardTitle>
        </CardHeader>

        <CardContent>
          {activities.length === 0 ? (
            <p className="text-center text-sm text-gray-400">No recent activity to show.</p>
          ) : (
            <ul className="max-h-[28rem] divide-y divide-gray-100 overflow-y-auto">
              {activities.map((activity) => {
                const { verb, Icon, style } = ACTIONS[activity.action];

                return (
                  <li key={activity.activityId} className="flex items-start gap-3 py-3">
                    <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${style}`}>
                      <Icon aria-hidden="true" />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="break-words text-sm text-gray-600">
                        <span className="font-semibold text-gray-900">
                          {activity.user?.username ?? "Unknown user"}
                        </span>{" "}
                        {verb}{" "}
                        <span className="font-medium capitalize text-gray-800">
                          {activity.description}
                        </span>
                      </p>
                      <time dateTime={activity.createdAt} className="text-xs text-gray-400">
                        {new Date(activity.createdAt).toLocaleString()}
                      </time>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}
