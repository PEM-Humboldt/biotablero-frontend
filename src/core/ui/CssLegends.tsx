import styled from "styled-components";

interface PropsLeg {
  orientation?: string;
  disabled?: boolean;
}

interface PropsPointLeg {
  marginRight?: string;
  marginLeft?: string;
}

interface PropsFilledLeg {
  color: string;
}

interface PropsSquareBorderLeg {
  color: string;
}

interface PropsLineLeg {
  color: string;
}

interface PropsThickLineLeg {
  color: string;
}

interface PropsTextLeg {
  color: string;
  image?: string;
  hoverImage?: string;
}

const Legend = styled.p<PropsLeg>`
  display: ${(props) => {
    if (props.orientation === "column") {
      return "block";
    }
    return "inline-block";
  }};
  font-size: 12px;
  color: #424242;
  opacity: ${(props) => (props.disabled ? 0.4 : 1)};
  line-height: 1;
  margin-right: 10px;
`;

const PointLegend = styled(Legend)<PropsPointLeg>`
  &:before {
    display: inline-block;
    content: "";
    width: 12px;
    height: 12px;
    margin-right: ${(props) => (props.marginRight ? props.marginRight : "5px")};
    border-radius: 6px;
    vertical-align: middle;
    margin-left: ${(props) => (props.marginLeft ? props.marginLeft : "0")};
  }
`;

const PointFilledLegend = styled(PointLegend)<PropsFilledLeg>`
  &:before {
    background-color: ${(props) => props.color};
  }
`;

const SquareFilledLegend = styled(PointLegend)<PropsFilledLeg>`
  &:before {
    background-color: ${(props) => props.color};
    border-radius: 0;
  }
`;

const SquareBorderLegend = styled(PointLegend)<PropsSquareBorderLeg>`
  &:before {
    color: #ffffff;
    border: 2px solid ${(props) => props.color};
    width: 7px;
    height: 7px;
    border-radius: 0;
  }
`;

const LineLegend = styled(Legend)<PropsLineLeg>`
  &:before {
    display: inline-block;
    content: "";
    width: 15px;
    height: 3px;
    margin-right: 5px;
    margin-bottom: 4px;
    border-bottom: 3px solid ${(props) => props.color};
    vertical-align: middle;
  }
`;

const ThickLineLegend = styled(LineLegend)<PropsThickLineLeg>`
  &:before {
    border-bottom: 8px solid ${(props) => props.color};
    height: 0px;
  }
`;

const TextLegend = styled(Legend)<PropsTextLeg>`
  margin-right: 1px;
  padding-bottom: 3px;
  color: ${(props) => props.color};

  &:before {
    display: inline-block;
    content: "";
    background: ${(props) =>
      props.image ? `url(${props.image}) no-repeat center` : ""};
    background-size: 15px;
    width: 15px;
    height: 26px;
    margin-right: 5px;
    vertical-align: middle;
  }

  &:hover {
    cursor: pointer;
  }

  &:hover:before {
    background: ${(props) =>
      props.hoverImage ? `url(${props.hoverImage}) no-repeat center` : ""};
    background-size: 15px;
    width: 15px;
    height: 26px;
  }

  &.filtered {
    border-bottom: 2px solid tomato;
  }
`;

export {
  PointFilledLegend,
  SquareFilledLegend, // TODO: borrable
  SquareBorderLegend,
  LineLegend, // TODO: borrable
  ThickLineLegend, // TODO: borrable
  TextLegend, // TODO: borrable
};
