import React from "react";
import TextField from "@material-ui/core/TextField";
import Button from "@material-ui/core/Button";
import { IAppState } from "../state";

interface IProps {
  state: IAppState;
}

const Sidebar = ({ state }: IProps) => (
  <div className="sidebarPanel">
    <div className="sidebarSearch">
      <TextField
        id="searchMessage"
        label="Search Message"
        variant="outlined"
        size="small"
        value={ state.searchQuery }
        onChange={ (inEvent) => state.setSearchQuery(inEvent.target.value) }
      />
      <Button
        variant="contained"
        color="primary"
        size="small"
        onClick={ state.searchMessages }
      >
        Search
      </Button>
    </div>
  </div>
);

export default Sidebar;
