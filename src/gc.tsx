import { Action, ActionPanel, Color, Icon, List, showToast, Toast } from "@raycast/api";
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
interface GrandCentralUsers {
  items: { id: number; name: string; email: string; jobTitle: string; admin: boolean }[];
}

/** The people of one account. Enter opens the account as that person, for the few who may. */
function LogInAsUser(props: { uid: string; account: string }) {
  const { isLoading, data } = useFetch<GrandCentralUsers>(`${CONTROL_URL.gc}/users/${props.uid}`, {
    headers: controlHeaders("gc"),
    onError: (error) => {
      showToast({ style: Toast.Style.Failure, title: "The users could not be loaded", message: error.message === "Forbidden" ? "You are not on the list of people who may log in as a user" : error.message });
    },
  });

  return <List isLoading={isLoading} navigationTitle={`Log in as a user of ${props.account}`} searchBarPlaceholder="Search by name or email...">
    {(data?.items ?? []).map(user => <List.Item key={user.id} title={user.name || user.email} subtitle={user.email} icon={Icon.Person}
      keywords={[user.email, ...user.email.split(/[@.]/), user.jobTitle].filter(Boolean)}
      accessories={[...(user.jobTitle ? [{ text: user.jobTitle }] : []), ...(user.admin ? [{ tag: { value: "Admin", color: Color.Blue } }] : [])]}
      actions={
        <ActionPanel>
          <Action title={`Log in as ${user.name || user.email}`} icon={Icon.Key} onAction={() => openControlLink("gc", `control-account/${props.uid}?user=${user.id}`, `${props.account} as ${user.name || user.email}`)} />
          <Action.CopyToClipboard content={user.email} title="Copy Email" shortcut={{modifiers: ['cmd', 'shift'], key: 'c'}} />
        </ActionPanel>
      } />)}
  </List>;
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
        <Action.Push title="Log in as User…" icon={Icon.Person} shortcut={{modifiers: ['cmd'], key: 'u'}} target={<LogInAsUser uid={item.uid.toString()} account={item.title} />} />
        <Action.CopyToClipboard content={item.uid.toString()} title="Copy Tenant Id" shortcut={{modifiers: ['cmd', 'shift'], key: 'c'}} />
      </ActionPanel>
    } />)}
    </List>;
}
