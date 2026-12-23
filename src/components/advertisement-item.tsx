import { BackHand, Chat } from "@mui/icons-material";
import { Card, CardActions, CardContent, IconButton, Tooltip, Typography } from "@mui/material";

import { useApp } from "#/components/app-context";
import ContentHeader from "#/components/content-header";
import { type Advertisement } from "#/lib/database";

type AdvertisementItemProps = {
  advertisement: Advertisement;
  onDelete: () => Promise<unknown>;
};

export default function AdvertisementItem(props: AdvertisementItemProps) {
  const { notify } = useApp();

  return (
    <Card component={"article"}>
      <ContentHeader kind={"Advertisement"} record={props.advertisement} onDelete={props.onDelete} />
      <CardContent sx={{ overflowWrap: "anywhere" }}>
        <Typography variant={"h6"} component={"h2"}>
          {props.advertisement.title}
        </Typography>
        <Typography color={"text.secondary"}>{props.advertisement.description}</Typography>
      </CardContent>
      <CardActions>
        <Tooltip title={"Join"}>
          <IconButton onClick={() => notify("Joining is not available yet.")}>
            <BackHand />
          </IconButton>
        </Tooltip>
        <Tooltip title={"Comment"}>
          <IconButton onClick={() => notify("Comments are not available yet.")}>
            <Chat />
          </IconButton>
        </Tooltip>
      </CardActions>
    </Card>
  );
}
