import { BackHandOutlined, ModeCommentOutlined } from "@mui/icons-material";
import { Box, Button, Typography } from "@mui/material";

import { useApp } from "#/components/app-context";
import ContentHeader from "#/components/content-header";
import { Section } from "#/components/page";
import { type Advertisement } from "#/lib/database";

type AdvertisementItemProps = {
  advertisement: Advertisement;
  onDelete: () => Promise<unknown>;
};

export default function AdvertisementItem(props: AdvertisementItemProps) {
  const { notify } = useApp();

  return (
    <Section>
      <article>
        <ContentHeader kind={"Advertisement"} record={props.advertisement} onDelete={props.onDelete} />
        <Box sx={{ overflowWrap: "anywhere", paddingInline: 2 }}>
          <Typography variant={"h2"} gutterBottom>
            {props.advertisement.title}
          </Typography>
          <Typography sx={{ whiteSpace: "pre-wrap" }}>{props.advertisement.description}</Typography>
        </Box>
        <Box sx={{ color: "text.secondary", display: "flex", padding: 0.5 }}>
          <Button
            color={"inherit"}
            startIcon={<BackHandOutlined />}
            onClick={() => notify("Joining is not available yet.")}
          >
            Join
          </Button>
          <Button
            color={"inherit"}
            startIcon={<ModeCommentOutlined />}
            onClick={() => notify("Comments are not available yet.")}
          >
            Comment
          </Button>
        </Box>
      </article>
    </Section>
  );
}
