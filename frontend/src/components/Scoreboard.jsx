function ScoreBar({ label, value, color }) {
    return (
        <div className="space-y-1">
            <div className="flex justify-between text-xs">
                <span className="text-gray-400">{label}</span>
                <span className={color}>{value}/100</span>
            </div>
            <div className="w-full h-2 bg-dark-600 rounded-full overflow-hidden">
                <div
                    className={`h-full rounded-full transition-all duration-500 ${color.replace("text-", "bg-")}`}
                    style={{ width: `${value}%` }}
                />
            </div>
        </div>
    );
}

export default function Scoreboard({ score }) {
    if (!score) return null;

    return (
        <div className="space-y-3 p-4 bg-dark-700 rounded-lg border border-dark-600">
            <h3 className="text-sm font-semibold text-gray-300">Code Quality Score</h3>
            <ScoreBar label="Performance" value={score.performance} color="text-accent-green" />
            <ScoreBar label="Security" value={score.security} color="text-accent-blue" />
            <ScoreBar label="Cleanliness" value={score.cleanliness} color="text-accent-purple" />
        </div>
    );
}
