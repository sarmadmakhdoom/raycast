import { Action, ActionPanel, Color, Icon, List } from "@raycast/api";
import { useFetch } from "@raycast/utils";
import { useMemo, useState } from "react";
import R from 'lodash';
import { CONTROL_URL, controlHeaders, listFailed, openControlLink } from "./control";

interface RaveRetailerData {
  items: { 
    title: string;
    subtitle: string;
    uid: string; }[]
}
export default function Command() {
  const {isLoading, data} = useFetch<RaveRetailerData>(CONTROL_URL.ai, { headers: controlHeaders("ai"), onError: listFailed });
  const [search, setSearch] = useState<string>("");

  const items = useMemo(() => {
    if(!data) return [];
    return R.sortBy(data.items, ['title']);
  }, [data])

  const filteredItems = useMemo(() => {
    return items.filter((item) => item.title?.toLowerCase().includes(search.toLowerCase()) || item.uid?.toString().toLowerCase().includes(search.toLowerCase()));
  }, [items, search]);
  
  return <List filtering={false} onSearchTextChange={setSearch} isLoading={isLoading} navigationTitle="Studio98.al" searchBarPlaceholder="Search Studio98 AI accounts...">
    {filteredItems.map((item, index) => <List.Item key={item.uid ?? `item-${index}`} title={item.title} icon={{source: 'ai98.png'}}
    accessories={item.uid ? [{text: {value: item.uid.toString(), color: Color.SecondaryText}, icon: Icon.CopyClipboard}] : []}
     actions={
      <ActionPanel>
        <Action title="Control Account" icon={Icon.Key} onAction={() => openControlLink("ai", `control-account/${item.uid}`, item.title)} />
        {item.uid && <Action.CopyToClipboard content={item.uid} title="Copy Tenant Id" shortcut={{modifiers: ['cmd', 'shift'], key: 'c'}} />}
        
      </ActionPanel>
    } />)}
    </List>;
}
