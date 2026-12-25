export declare const FIELD_06_ENABLED: boolean;
export declare function shouldShowField06(options: {mobile:boolean;home:boolean;enabled?:boolean;search?:string}):boolean;
export declare function bindField06(button:HTMLElement, video:HTMLVideoElement, options: {
  src:string; poster:string; skipIntro?:boolean; onFailure?:()=>void;
}):()=>void;
