import { Action, ActionPanel, Color, Icon, List } from "@raycast/api";
import { useFetch } from "@raycast/utils";
import { useMemo, useState } from "react";
import R from 'lodash';
import { CONTROL_URL, controlHeaders, listFailed, openControlLink } from "./control";

interface GrandCentralData {
  items: {
    title: string;
    subtitle: string;
    uid: string | number; }[]
}
export default function Command() {
  const {isLoading, data} = useFetch<GrandCentralData>(CONTROL_URL.gc, { headers: controlHeaders("gc"), onError: listFailed });
  const [search, setSearch] = useState<string>("");

  const items = useMemo(() => {
    if(!data) return [];
    return R.sortBy(data.items, ['title']);
  }, [data])

  const filteredItems = useMemo(() => {
    return items.filter((item) => item.title.toLowerCase().includes(search.toLowerCase()) || item.uid.toString().toLowerCase().includes(search.toLowerCase()));
  }, [items, search]);


  return <List filtering={false} onSearchTextChange={setSearch} isLoading={isLoading} navigationTitle="GrandCentr.al" searchBarPlaceholder="Search GrandCentral accounts...">
    {filteredItems.map(item => <List.Item key={item.uid} title={item.title} icon={{source: 'gc.png'}}
    accessories={[{text: {value: item.uid.toString(), color: Color.SecondaryText}, icon: Icon.CopyClipboard}]}
     actions={
      <ActionPanel>
        <Action title="Control Account" icon={Icon.Key} onAction={() => openControlLink("gc", `control-account/${item.uid}`, item.title)} />
        <Action.CopyToClipboard content={item.uid.toString()} title="Copy Tenant Id" shortcut={{modifiers: ['cmd', 'shift'], key: 'c'}} />
      </ActionPanel>
    } />)}
    </List>;
}
