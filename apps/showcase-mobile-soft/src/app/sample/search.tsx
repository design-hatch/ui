import { useRouter } from "expo-router";
import { SearchPage } from "../../layouts/search";
import { useOpenItem } from "../../sample-app/detail-views";
import { useNetwork } from "../../sample-app/network";
import { useSession } from "../../sample-app/session";
import { POPULAR, searchSample, suggestSample } from "../../samples/search";

export default function SearchScreen() {
  const router = useRouter();
  const { recent, setRecent } = useSession();
  const { offline, request } = useNetwork();
  return (
    <SearchPage
      recent={recent}
      onClearRecent={() => setRecent(() => [])}
      popular={POPULAR}
      suggest={suggestSample}
      offline={offline}
      onSearch={async (keyword) => {
        // 刚搜过的排在最前面，只留最近几个
        setRecent((all) => [keyword, ...all.filter((word) => word !== keyword)].slice(0, 6));
        await request(`search-${keyword}`, 1000);
        return searchSample(keyword);
      }}
      onBack={router.back}
      onOpen={useOpenItem()}
    />
  );
}
