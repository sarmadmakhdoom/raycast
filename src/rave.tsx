import { Action, ActionPanel, Form, Icon, List } from "@raycast/api";
import { useFetch } from "@raycast/utils";
import { Fragment, useMemo, useState } from "react";
import R from 'lodash';
import { CONTROL_URL, controlHeaders, listFailed, openControlLink } from "./control";

interface RaveRetailerData {
  items: { 
    title: string;
    subtitle: string;
    arg: string;
    stageFrontend: string;
    hasStage: boolean;
    mods: {
      cmd: {
        arg: string;
      }
      shift: {
        arg: string;
      }
      alt: {
        arg: string;
      }
      ctrl: {
        arg: string;
      }
    }
    uid: string; }[]
}
/** Opens the store's website as one of its customers, for the few who may. The email is typed: a store can have thousands. */
function LogInAsCustomer(props: { uid: string; store: string; hasStage: boolean }) {
  const [emailError, setEmailError] = useState<string | undefined>();

  return <Form navigationTitle={`Log in as a customer of ${props.store}`}
    actions={
      <ActionPanel>
        <Action.SubmitForm title="Log in as Customer" icon={Icon.Key} onSubmit={(values: { email: string; site: string }) => {
          const email = values.email.trim();
          if (!/^\S+@\S+\.\S+$/.test(email)) {
            setEmailError("Enter the customer's email address");
            return;
          }
          openControlLink("rave", `customer/${props.uid}${values.site}?email=${encodeURIComponent(email)}`, `${props.store} as ${email}`);
        }} />
      </ActionPanel>
    }>
    <Form.TextField id="email" title="Customer Email" placeholder="customer@example.com" autoFocus error={emailError} onChange={() => setEmailError(undefined)} />
    <Form.Dropdown id="site" title="Website" defaultValue="">
      <Form.Dropdown.Item value="" title="Live website" />
      {props.hasStage && <Form.Dropdown.Item value="/1" title="Stage 1" />}
      {props.hasStage && <Form.Dropdown.Item value="/2" title="Stage 2" />}
      {props.hasStage && <Form.Dropdown.Item value="/3" title="Stage 3" />}
    </Form.Dropdown>
    <Form.Description text="Opens the store's website logged in as this customer, for two hours. The website shows who opened it." />
  </Form>;
}

export default function Command() {
  const {isLoading, data} = useFetch<RaveRetailerData>(CONTROL_URL.rave, { headers: controlHeaders("rave"), onError: listFailed });
  const [search, setSearch] = useState<string>("");

  const items = useMemo(() => {
    if(!data) return [];
    return R.sortBy(data.items, ['title']);
  }, [data])

  const filteredItems = useMemo(() => {
    return items.filter((item) => item.title.toLowerCase().includes(search.toLowerCase()) || item.uid.toString().toLowerCase().includes(search.toLowerCase()));
  }, [items, search]);


  return <List isShowingDetail filtering={false} onSearchTextChange={setSearch} isLoading={isLoading} navigationTitle="Rave Retailer" searchBarPlaceholder="Search RaveRetailer websites...">
    {filteredItems.map(item => <List.Item key={item.uid} title={item.title}  icon={{source: 'rave.png'}}
    detail={
      <List.Item.Detail 
      metadata={
        <List.Item.Detail.Metadata>
          <List.Item.Detail.Metadata.Label title="App ID" text={item.uid} />
          <List.Item.Detail.Metadata.Link title="URL" text={item.mods.cmd.arg} target={item.mods.cmd.arg} />
          {item.hasStage && (<Fragment>

          <List.Item.Detail.Metadata.Separator />
          <List.Item.Detail.Metadata.Label title="Stage 1" />
          <List.Item.Detail.Metadata.Link title="Backend" text={item.mods.alt.arg} target={item.mods.alt.arg} />
          <List.Item.Detail.Metadata.Link title="Frontend" text={item.stageFrontend} target={item.stageFrontend} />
          <List.Item.Detail.Metadata.Separator />
          <List.Item.Detail.Metadata.Label title="Stage 2" />
          <List.Item.Detail.Metadata.Link title="Backend" text={item.mods.alt.arg.replace('stage1', 'stage2')} target={item.mods.alt.arg.replace('stage1', 'stage2')} />
          <List.Item.Detail.Metadata.Link title="Frontend" text={item.stageFrontend.replace('raveretailer.dev', 'v2.raveretailer.dev')} target={item.stageFrontend.replace('raveretailer.dev', 'v2.raveretailer.dev')} />
          <List.Item.Detail.Metadata.Separator />
          <List.Item.Detail.Metadata.Label title="Stage 3" />
          <List.Item.Detail.Metadata.Link title="Backend" text={item.mods.alt.arg.replace('stage1', 'stage3')} target={item.mods.alt.arg.replace('stage1', 'stage3')} />
          <List.Item.Detail.Metadata.Link title="Frontend" text={item.stageFrontend.replace('raveretailer.dev', 'v3.raveretailer.dev')} target={item.stageFrontend.replace('raveretailer.dev', 'v3.raveretailer.dev')} />
          </Fragment>)}
          <List.Item.Detail.Metadata.Separator />
          <List.Item.Detail.Metadata.Label title="Local" />
          <List.Item.Detail.Metadata.Label title="URL" text={item.mods.shift.arg} />
          <List.Item.Detail.Metadata.Separator />
        </List.Item.Detail.Metadata>
      }
      />
    }
      actions={
      <ActionPanel>
        <Action title="Control Account" icon={Icon.Key} onAction={() => openControlLink("rave", `control/${item.uid}`, item.title)} />
        <Action.Push title="Log in as Customer…" icon={Icon.Person} shortcut={{modifiers: ['cmd'], key: 'u'}} target={<LogInAsCustomer uid={item.uid} store={item.title} hasStage={item.hasStage} />} />
        <Action.OpenInBrowser url={item.mods.cmd.arg} title={`Open ${item.mods.cmd.arg}`} />
        <Action.CopyToClipboard content={item.uid} title="Copy Tenant Id" shortcut={{modifiers: ['cmd', 'shift'], key: 'c'}} />
        <Action.OpenInBrowser url={item.mods.shift.arg} title={`Open ${item.mods.shift.arg}`} shortcut={{modifiers: ['shift'], key: 'return'}} />
        <Action title="Control Stage 1 - Backend" icon={Icon.Key} shortcut={{modifiers: ['cmd'], key: '1'}} onAction={() => openControlLink("rave", `control/${item.uid}/1`, `${item.title} (stage 1)`)} />
        <Action title="Control Stage 2 - Backend" icon={Icon.Key} shortcut={{modifiers: ['cmd'], key: '2'}} onAction={() => openControlLink("rave", `control/${item.uid}/2`, `${item.title} (stage 2)`)} />
        <Action title="Control Stage 3 - Backend" icon={Icon.Key} shortcut={{modifiers: ['cmd'], key: '3'}} onAction={() => openControlLink("rave", `control/${item.uid}/3`, `${item.title} (stage 3)`)} />

        <Action.OpenInBrowser url={item.stageFrontend} title={`Open Stage 1 - Frontend`} shortcut={{modifiers: ['cmd', 'opt'], key: '1'}} />
        <Action.OpenInBrowser url={item.stageFrontend.replace('raveretailer.dev', 'v2.raveretailer.dev')} title={`Open Stage 2 - Frontend`} shortcut={{modifiers: ['cmd', 'opt'], key: '2'}} />
        <Action.OpenInBrowser url={item.stageFrontend.replace('raveretailer.dev', 'v3.raveretailer.dev')} title={`Open Stage 3 - Frontend`} shortcut={{modifiers: ['cmd', 'opt'], key: '3'}} />
        
      </ActionPanel>
    } />)}
    </List>;
}
