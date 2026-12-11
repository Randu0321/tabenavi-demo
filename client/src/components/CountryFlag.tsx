
const countryCodes: Record<string, string> = {
  "sri lanka": "lk",
  "nepal": "np",
  "philippines": "ph",
  "china": "cn",
  "japan": "jp",
  "south korea": "kr",
  "thailand": "th",
  "italy": "it",
  "vietnam": "vn",
  "lk": "lk",
  "np": "np",
  "ph": "ph",
  "cn": "cn",
  "jp": "jp",
  "kr": "kr",
  "th": "th",
  "it": "it",
  "vn": "vn",
};

export default function CountryFlag({
  country,
  showName = true,
}: {
  country?: string | null;
  showName?: boolean;
}) {
  const name = country?.trim() || "";
  const code = countryCodes[name.toLowerCase()];

  if (!code) {
    return <span>{showName ? name || "International" : "🌐"}</span>;
  }

  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: "7px",
      }}
    >
      <img
        src={`https://flagcdn.com/${code}.svg`}
        alt={`${name} flag`}
        width={28}
        height={20}
        loading="lazy"
        style={{
          width: "28px",
          height: "20px",
          objectFit: "cover",
          borderRadius: "3px",
          flexShrink: 0,
        }}
      />
      {showName && <span>{name}</span>}
    </span>
  );
}
